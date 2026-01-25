import React, { useState, useRef } from 'react';
import { View, Text, TextInput, FlatList, ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import CustomButton from '@/components/general/CustomButton';
import Colors from '@/constants/Colors';
import { useColorScheme } from 'react-native';
import { useProfile, useWorkouts } from '@/store'; // Assuming useWorkouts for starting workout
import { generateWorkoutSuggestion } from '@/services/geminiService';
import { router } from 'expo-router';

import { WorkoutSuggestion } from '@/types/models'; // This should be the only import

type Message = {
  id: string;
  type: 'user' | 'bot';
  text: string;
};

export default function ChatbotScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const { userProfile } = useProfile();
  const startWorkout = useWorkouts((state) => state.startWorkout);
  const startWorkoutWithExercises = useWorkouts((state) => state.startWorkoutWithExercises); // Add this

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [workoutSuggestion, setWorkoutSuggestion] = useState<WorkoutSuggestion | null>(null); // To store parsed suggestion
  const [showActionButtons, setShowActionButtons] = useState(false); // To show Go/No buttons

  const flatListRef = useRef<FlatList>(null);

  const sendMessageToGemini = async (prompt: string) => {
    setIsLoading(true);
    let botResponseText = "I apologize, but I'm having trouble generating a workout suggestion right now. Please try again later.";
    let parsedWorkout: WorkoutSuggestion | null = null;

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
      
      Present this as a conversational response. If you think the request is a workout suggestion, include the exercises formatted clearly within a JSON object at the end of your conversational response. The JSON object should have a single key "workout" which is an array of exercise objects. Each exercise object MUST have "name" (string), "sets" (number), "reps" (string), and "weight" (string).
      
      If the user asks anything unrelated to fitness or workouts, or if you cannot generate a workout suggestion, respond conversationally with "I am just a trainer for fitness and workouts. How can I help you with your fitness goals today?". Do NOT include any JSON in such cases.
      
      Example Conversational Response with JSON:
      "Alright, based on your goal of ${userProfile.goal}, here's a great workout for ${prompt}!
      
      1. Barbell Bench Press: 3 sets of 8-12 reps (50kg)
      2. Incline Dumbbell Press: 3 sets of 10-15 reps (20kg dumbbells)
      3. Cable Crossover: 3 sets of 12-15 reps (moderate weight)
      
      Let me know if you'd like to try this one!
      
      {
        "workout": [
          { "name": "Barbell Bench Press", "sets": 3, "reps": "8-12", "weight": "50kg" },
          { "name": "Incline Dumbbell Press", "sets": 3, "reps": "10-15", "weight": "20kg dumbbells" },
          { "name": "Cable Crossover", "sets": 3, "reps": "12-15", "weight": "moderate weight" }
        ]
      }"
      
      User's request: "${prompt}"`;

      const geminiResponse = await generateWorkoutSuggestion(fullPrompt);
      botResponseText = geminiResponse; // Store raw response for debugging/display

      // Attempt to extract and parse JSON response
      const jsonRegex = /```json\n([\s\S]*?)\n```/; // Assuming Gemini might wrap JSON in markdown code block
      const jsonMatch = geminiResponse.match(jsonRegex);
      
      let conversationalText = geminiResponse; // Default to full response
      let extractedJsonString: string | undefined;

      if (jsonMatch && jsonMatch[1]) {
        extractedJsonString = jsonMatch[1];
        // Remove the JSON block from the conversational text for display
        conversationalText = geminiResponse.replace(jsonMatch[0], '').trim();
      }

      try {
        if (extractedJsonString) {
          const jsonResponse = JSON.parse(extractedJsonString);
          if (jsonResponse.response) { // If it's a "I am just a trainer" response
            botResponseText = jsonResponse.response;
            setShowActionButtons(false); // Ensure buttons are hidden for non-workout responses
          } else if (jsonResponse.workout && Array.isArray(jsonResponse.workout)) { // Changed from 'exercises' to 'workout' key
            parsedWorkout = { exercises: jsonResponse.workout } as WorkoutSuggestion;
            botResponseText = conversationalText; // Display only the conversational part
            setShowActionButtons(true); // Show buttons only if a valid workout is parsed
          } else {
              // If JSON is there but not recognized, display full conversational text
              botResponseText = conversationalText;
              setShowActionButtons(false);
          }
        } else {
            // No JSON found, display full response as conversational
            botResponseText = conversationalText;
            setShowActionButtons(false);
        }
      } catch (jsonError) {
        console.warn("Could not parse extracted JSON. Displaying full response as conversational:", geminiResponse);
        // If JSON parsing fails, use full response as bot's text
        botResponseText = conversationalText; // Use conversational part if extracted, else full geminiResponse
        setShowActionButtons(false);
      }
      
      setMessages((prevMessages) => [
        ...prevMessages,
        { id: Date.now().toString() + 'bot', type: 'bot', text: botResponseText },
      ]);
      
      if (parsedWorkout) {
        setWorkoutSuggestion(parsedWorkout);
        setShowActionButtons(true);
      } else {
        setShowActionButtons(false);
      }

    } catch (error: any) {
      console.error('Error sending message to Gemini:', error);
      if (error.message.includes("User profile not loaded")) {
        botResponseText = "Please complete your profile in the Settings tab before asking for workout suggestions.";
      } else {
        botResponseText = "I apologize, but I'm having trouble generating a workout suggestion right now. Please try again later.";
      }
      setMessages((prevMessages) => [
        ...prevMessages,
        { id: Date.now().toString() + 'bot', type: 'bot', text: botResponseText },
      ]);
      Alert.alert('Error', botResponseText);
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

    const newUserMessage: Message = {
      id: Date.now().toString() + 'user',
      type: 'user',
      text: inputMessage.trim(),
    };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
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
      setMessages([]);
      setWorkoutSuggestion(null);
      setShowActionButtons(false);
    } catch (e) {
      console.error("Error starting workout with suggestion:", e);
      Alert.alert('Error', 'Could not start a new workout with the suggestion.');
    }
  };

  const handleNo = () => {
    setWorkoutSuggestion(null);
    setShowActionButtons(false);
    // Optionally, add a friendly bot response
    setMessages((prevMessages) => [
      ...prevMessages,
      { id: Date.now().toString() + 'bot-no', type: 'bot', text: "No worries! Let me know if you need another suggestion." },
    ]);
  };


  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[
      styles.messageBubble,
      item.type === 'user' ? styles.userBubble : styles.botBubble,
      { backgroundColor: item.type === 'user' ? theme.tint : theme.textInputBackground },
    ]}>
      <Text style={{ color: item.type === 'user' ? Colors.light.text : theme.text }}>
        {item.text}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} // Adjust as needed
    >
      <FlatList
        ref={flatListRef}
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
    maxWidth: '80%',
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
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
});