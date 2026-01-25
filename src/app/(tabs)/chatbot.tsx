import React, { useState, useRef, useLayoutEffect, useEffect } from 'react'; // Add useLayoutEffect
import { View, Text, TextInput, FlatList, ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import CustomButton from '@/components/general/CustomButton';
import Colors from '@/constants/Colors';
import { useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // New import
import { useProfile, useWorkouts, useChat } from '@/store'; // Add useChat
import { generateWorkoutSuggestion } from '@/services/geminiService';
import { router } from 'expo-router';
import { useNavigation } from '@react-navigation/native'; // New Import
import { WorkoutSuggestion, Message, BotResponseContent } from '@/types/models'; // This should be the only import
import { ChatHistoryModal } from '@/components/chatbot/ChatHistoryModal';
import { NewChatButton } from '@/components/chatbot/NewChatButton'; // New Import
import { ChatHistoryButton } from '@/components/chatbot/ChatHistoryButton'; // New Import

export default function ChatbotScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const { userProfile } = useProfile();
  const startWorkoutWithExercises = useWorkouts((state) => state.startWorkoutWithExercises);

  const {
    chatSessions,
    currentChatSessionId,
    messages,
    loadChatSessions,
    loadMessages,
    startNewChat,
    addMessage,
    setCurrentChatSession,
  } = useChat();

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [workoutSuggestion, setWorkoutSuggestion] = useState<WorkoutSuggestion | null>(null);
  const [showActionButtons, setShowActionButtons] = useState(false);
  const [isChatHistoryModalVisible, setIsChatHistoryModalVisible] = useState(false); // For chat history modal

  const navigation = useNavigation(); // Import useNavigation

  // Use navigation.setOptions to pass a function to the headerRight
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row' }}>
          <NewChatButton />
          <ChatHistoryButton onPress={() => setIsChatHistoryModalVisible(true)} />
        </View>
      ),
    });
  }, [navigation, setIsChatHistoryModalVisible]); // Add navigation to dependencies

  useEffect(() => {
    loadChatSessions();
  }, [loadChatSessions]);

  useEffect(() => {
    // If no session is active, start a new one
    if (!currentChatSessionId && chatSessions.length === 0) {
      startNewChat();
    } else if (!currentChatSessionId && chatSessions.length > 0) {
      // If sessions exist but none is current, load the most recent one
      setCurrentChatSession(chatSessions[0].id);
    }
  }, [currentChatSessionId, chatSessions.length, startNewChat, setCurrentChatSession]);

  const flatListRef = useRef<FlatList>(null);

  const sendMessageToGemini = async (prompt: string) => {
    setIsLoading(true);
    // Add user message to current session immediately
    await addMessage('user', prompt); // Save user message to DB
    
    let botMessageText = "I apologize, but I'm having trouble generating a workout suggestion right now. Please try again later.";
    let botMessageContent: BotResponseContent | { response: string } | undefined;
    let parsedWorkout: WorkoutSuggestion | null = null; // Still needed for the "Go" button

    try {
      if (!userProfile) {
        throw new Error("User profile not loaded. Cannot generate workout.");
      }

      const fullPrompt = `You are a friendly and encouraging fitness trainer. The user's profile is - Height: ${userProfile.height}cm, Weight: ${userProfile.weight}kg, Goal: ${userProfile.goal}.
      The user is asking for a workout for: "${prompt}".
      
      Please suggest 3-4 exercises. For each exercise, provide:
      - Name of the exercise
      - Recommended number of sets
      - Recommended reps (e.g., "8-12", "to failure")
      - Recommended weight (e.g., "50kg", "bodyweight", "light", "heavy")
      
      Present your response as a JSON object with the following keys:
      - "introMessage": (string) A friendly conversational introduction.
      - "workoutPlan": (array of objects) Each object representing an exercise with "name" (string), "sets" (number), "reps" (string), and "weight" (string).
      - "explanationAfterTable": (string) A detailed explanation about the workout or exercises, to be displayed after the workout table.
      - "outroMessage": (string) A friendly conversational closing remark.
      
      If the user asks anything unrelated to fitness or workouts, or if you cannot generate a workout suggestion, respond conversationally within a JSON object with a single key "response" containing "I am just a trainer for fitness and workouts. How can I help you with your fitness goals today?". Do NOT include any other keys in such cases.
      
      Example of a workout suggestion JSON response:
      {
        "introMessage": "Alright, based on your goal of ${userProfile.goal}, here's a great workout for ${prompt}!",
        "workoutPlan": [
          { "name": "Barbell Bench Press", "sets": 3, "reps": "8-12", "weight": "50kg" },
          { "name": "Incline Dumbbell Press", "sets": 3, "reps": "10-15", "weight": "20kg dumbbells" },
          { "name": "Cable Crossover", "sets": 3, "reps": "12-15", "weight": "moderate weight" }
        ],
        "explanationAfterTable": "Barbell Bench Press is a compound exercise targeting the chest, shoulders, and triceps. Incline Dumbbell Press emphasizes the upper chest. Cable Crossovers provide a good stretch and contraction for the chest muscles. Focus on controlled movements and proper form.",
        "outroMessage": "Let me know if you'd like to try this one! Remember to focus on form and listen to your body."
      }
      
      User's request: "${prompt}"`;

      const geminiResponse = await generateWorkoutSuggestion(fullPrompt);

      // Attempt to extract and parse JSON response
      const jsonRegex = /```json\n([\s\S]*?)\n```/;
      const jsonMatch = geminiResponse.match(jsonRegex);
      
      let extractedJsonString: string | undefined;

      if (jsonMatch && jsonMatch[1]) {
        extractedJsonString = jsonMatch[1];
      }

      try {
        if (extractedJsonString) {
          const jsonResponse = JSON.parse(extractedJsonString);

          // Check if it's a generic "I am just a trainer" response
          if (jsonResponse.response) {
            botMessageContent = { response: jsonResponse.response };
            botMessageText = jsonResponse.response;
            setShowActionButtons(false);
          } 
          // Check if it's a structured workout plan response
          else if (jsonResponse.workoutPlan && Array.isArray(jsonResponse.workoutPlan) && 
                     jsonResponse.introMessage && jsonResponse.explanationAfterTable && jsonResponse.outroMessage) {
            botMessageContent = {
              introMessage: jsonResponse.introMessage,
              workoutPlan: jsonResponse.workoutPlan,
              explanationAfterTable: jsonResponse.explanationAfterTable,
              outroMessage: jsonResponse.outroMessage,
            };
            botMessageText = jsonResponse.introMessage; // Display intro as main text for now
            parsedWorkout = { exercises: jsonResponse.workoutPlan }; // For "Go" button
            setShowActionButtons(true);
          } 
          // If JSON is there but not recognized, fallback to full conversational text
          else {
            botMessageText = geminiResponse; // Use full response if not structured JSON
            botMessageContent = { response: geminiResponse };
            setShowActionButtons(false);
          }
        } else {
            // No JSON found, display full response as conversational
            botMessageText = geminiResponse;
            botMessageContent = { response: geminiResponse };
            setShowActionButtons(false);
        }
      } catch (jsonError) {
        console.warn("Could not parse extracted JSON. Displaying full response as conversational:", geminiResponse);
        botMessageText = geminiResponse;
        botMessageContent = { response: geminiResponse };
        setShowActionButtons(false);
      }
      
      await addMessage('bot', botMessageText, botMessageContent); // Pass structured content

      if (parsedWorkout) {
        setWorkoutSuggestion(parsedWorkout);
        setShowActionButtons(true);
      } else {
        setWorkoutSuggestion(null); // Ensure workoutSuggestion is null if no workout plan
        setShowActionButtons(false);
      }

    } catch (error: any) {
      console.error('Error sending message to Gemini:', error);
      if (error.message.includes("User profile not loaded")) {
        botMessageText = "Please complete your profile in the Settings tab before asking for workout suggestions.";
      } else {
        botMessageText = "I apologize, but I'm having trouble generating a workout suggestion right now. Please try again later.";
      }
      botMessageContent = { response: botMessageText };
      await addMessage('bot', botMessageText, botMessageContent); // Save error message with structured content
      Alert.alert('Error', botMessageText);
    } finally {
      setIsLoading(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleSendMessage = () => {
    if (inputMessage.trim() === '') return;

    if (!userProfile) {
      Alert.alert('Profile Missing', 'Please complete your profile in the Settings tab before using the chatbot.');
      return;
    }

    sendMessageToGemini(inputMessage.trim());
    setInputMessage('');
    setShowActionButtons(false); // Hide action buttons on new message
    setWorkoutSuggestion(null);
  };

  const handleGo = async () => {
    if (!workoutSuggestion) {
      Alert.alert('No workout', 'Please get a workout suggestion first.');
      return;
    }
    try {
      await startWorkoutWithExercises(workoutSuggestion); // Use the new action
      router.push('/workout/current');
      // Clear chat after starting workout
      await setCurrentChatSession(null); // Clear messages by setting current session to null
      setWorkoutSuggestion(null);
      setShowActionButtons(false);
    } catch (e) {
      console.error("Error starting workout with suggestion:", e);
      Alert.alert('Error', 'Could not start a new workout with the suggestion.');
    }
  };

  const handleNo = async () => { // Marked as async
    setWorkoutSuggestion(null);
    setShowActionButtons(false);
    // Optionally, add a friendly bot response
    await addMessage('bot', "No worries! Let me know if you need another suggestion.");
  };


  const renderTextWithBold = (text: string, theme: any) => {
    const lines = text.split('\n');
    return lines.map((line, lineIndex) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <Text key={`line-${lineIndex}`}>
          {parts.map((part, partIndex) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <Text key={`line-${lineIndex}-part-${partIndex}`} style={{ fontWeight: 'bold', color: theme.text, letterSpacing: 0.5 }}>
                  {part.slice(2, -2)}
                </Text>
              );
            }
            return (
              <Text key={`line-${lineIndex}-part-${partIndex}`} style={{ color: theme.text, letterSpacing: 0.5 }}>
                {part}
              </Text>
            );
          })}
        </Text>
      );
    });
  };

  const WorkoutTable = ({ workoutPlan, theme }: { workoutPlan: BotResponseContent['workoutPlan']; theme: any }) => (
    <View style={[styles.tableContainer, { borderColor: theme.tabIconDefault }]}>
      <View style={[styles.tableHeader, { backgroundColor: theme.tint }]}>
        <Text style={[styles.tableHeaderText, { color: Colors.light.text, borderRightWidth: 1, borderColor: theme.tabIconDefault }]}>Exercise</Text>
        <Text style={[styles.tableHeaderText, { color: Colors.light.text, borderRightWidth: 1, borderColor: theme.tabIconDefault }]}>Sets</Text>
        <Text style={[styles.tableHeaderText, { color: Colors.light.text, borderRightWidth: 1, borderColor: theme.tabIconDefault }]}>Reps</Text>
        <Text style={[styles.tableHeaderText, { color: Colors.light.text }]}>Weight</Text>
      </View>
      {workoutPlan.map((exercise: { name: string; sets: number; reps: string; weight?: string }, index) => (
        <View key={index} style={[styles.tableRow, { borderBottomColor: theme.tabIconDefault }]}>
          <Text style={[styles.tableCell, { color: theme.text, borderRightWidth: 1, borderColor: theme.tabIconDefault }]}>{exercise.name}</Text>
          <Text style={[styles.tableCell, { color: theme.text, borderRightWidth: 1, borderColor: theme.tabIconDefault }]}>{exercise.sets}</Text>
          <Text style={[styles.tableCell, { color: theme.text, borderRightWidth: 1, borderColor: theme.tabIconDefault }]}>{exercise.reps}</Text>
          <Text style={[styles.tableCell, { color: theme.text }]}>{exercise.weight}</Text>
        </View>
      ))}
    </View>
  );

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageBubble,
      item.type === 'user' ? styles.userBubble : styles.botBubble,
      { backgroundColor: item.type === 'user' ? theme.tint : theme.textInputBackground },
    ]}>
      {item.type === 'user' ? (
        <Text style={{ color: Colors.light.text, letterSpacing: 0.5 }}>
          {item.text}
        </Text>
      ) : (
        // Bot message rendering
        item.botResponseContent && 'workoutPlan' in item.botResponseContent ? (
          <View>
            {item.botResponseContent.introMessage && (
              <Text style={{ color: theme.text, letterSpacing: 0.5, marginBottom: 8 }}>
                {item.botResponseContent.introMessage}
              </Text>
            )}
            <WorkoutTable workoutPlan={item.botResponseContent.workoutPlan} theme={theme} />
            {item.botResponseContent.explanationAfterTable && (
              <Text style={{ color: theme.text, letterSpacing: 0.5, marginTop: 8 }}>
                {item.botResponseContent.explanationAfterTable}
              </Text>
            )}
            {item.botResponseContent.outroMessage && (
              <Text style={{ color: theme.text, letterSpacing: 0.5, marginTop: 8 }}>
                {item.botResponseContent.outroMessage}
              </Text>
            )}
          </View>
        ) : (
          // Fallback for generic bot responses
          <Text style={{ color: theme.text, letterSpacing: 0.5 }}>
            {renderTextWithBold(item.text, theme)}
          </Text>
        )
      )}
    </View>
  );

  const insets = useSafeAreaInsets(); // Get safe area insets

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : undefined} // Let KeyboardAvoidingView calculate for Android
    >
      <View style={{ flex: 1 }}>
        <FlatList        ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {isLoading && (
          <ActivityIndicator size="large" color={theme.tint} style={styles.loadingIndicator} />
        )}

        {showActionButtons && (
          <View style={styles.actionButtonsContainer}>
            <CustomButton title="Go" onPress={handleGo} style={styles.actionButton} />
            <CustomButton title="No" onPress={handleNo} style={styles.actionButton} />
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.textInput, { borderColor: theme.tabIconDefault, color: theme.text, backgroundColor: theme.textInputBackground }]}
            placeholder="Ask your trainer for a workout (e.g., 'triceps')"
            placeholderTextColor={theme.tabIconDefault}
            value={inputMessage}
            onChangeText={setInputMessage}
            onSubmitEditing={handleSendMessage}
            multiline
          />
          <CustomButton title="Send" onPress={handleSendMessage} disabled={isLoading} style={styles.sendButton} />
        </View>

        <ChatHistoryModal
          isVisible={isChatHistoryModalVisible}
          onClose={() => setIsChatHistoryModalVisible(false)}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messageList: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  messageBubble: {
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
    marginHorizontal: 10, // Add horizontal padding to the bubble itself
  },
  userBubble: {
    alignSelf: 'flex-end',
    borderTopRightRadius: 2,
  },
  botBubble: {
    alignSelf: 'flex-start',
    borderTopLeftRadius: 2,
  },
  loadingIndicator: {
    marginVertical: 10,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ccc', // Placeholder color
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ccc', // Placeholder color
  },
  textInput: {
    flex: 1, // Allows TextInput to grow
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    fontSize: 16,
  },
  sendButton: { // New style for the send button
    width: 80, // Fixed width for the send button
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableContainer: {
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 10,
    overflow: 'hidden',
    width: '100%', // Ensure it takes full width
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 0, // Remove horizontal padding from header to control spacing with cell padding
    borderBottomWidth: 1,
  },
  tableHeaderText: {
    width: '25%', // Distribute width evenly
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
    textAlign: 'center', // Center align text
    paddingHorizontal: 4, // Add padding to header text
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 0, // Remove horizontal padding from row to control spacing with cell padding
    borderBottomWidth: 1,
  },
  tableCell: {
    width: '25%', // Distribute width evenly
    fontSize: 14,
    letterSpacing: 0.5,
    textAlign: 'center', // Center align text
    paddingHorizontal: 4, // Add padding to cell text
  },
});