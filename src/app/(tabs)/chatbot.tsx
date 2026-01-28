import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native'; // New Import
import { router } from 'expo-router';
import React, { useState, useRef, useLayoutEffect, useEffect, useCallback } from 'react'; // Add useCallback
import { View, Text, TextInput, FlatList, ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, Keyboard } from 'react-native';
import Animated, { FadeIn, SlideInRight, SlideInLeft, SlideInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // New import
import * as Haptics from 'expo-haptics';

import { ChatHistoryButton } from '@/components/chatbot/ChatHistoryButton'; // New Import
import { ChatHistoryModal } from '@/components/chatbot/ChatHistoryModal';
import { NewChatButton } from '@/components/chatbot/NewChatButton'; // New Import
import CustomButton from '@/components/general/CustomButton';
import { CustomAlert } from '@/components/general/CustomAlert';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { generateWorkoutSuggestion, cancelGenerateRequest } from '@/services/groqService';
import { useProfile, useWorkouts, useChat } from '@/store'; // Add useChat
import { WorkoutSuggestion, Message, BotResponseContent } from '@/types/models'; // This should be the only import
import { getAllPersonalRecords } from '@/db/personalRecords';
import { getRecoveryLogsForDateRange } from '@/db/recoveryLogs';
import { getWeightHistory } from '@/db/weightHistory';


export default function ChatbotScreen() {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const { userProfile } = useProfile();
  const workouts = useWorkouts((state) => state.workouts);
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
  const [appData, setAppData] = useState<{ personalRecords: any[]; recoveryLogs: any[]; weightHistory: any[] } | null>(null);
  const [alertState, setAlertState] = useState({ visible: false, title: '', message: '' });

  const navigation = useNavigation(); // Import useNavigation

  // Load app data on mount
  useEffect(() => {
    const loadAppData = async () => {
      try {
        const prs = await getAllPersonalRecords();
        const today = new Date().toISOString().split('T')[0];
        const sixtyDaysAgo = new Date(new Date().getTime() - 60 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0];
        const recovery = await getRecoveryLogsForDateRange(sixtyDaysAgo, today);
        const weight = await getWeightHistory();

        setAppData({
          personalRecords: prs,
          recoveryLogs: recovery,
          weightHistory: weight,
        });
      } catch (error) {
        console.error('Failed to load app data for AI context:', error);
      }
    };

    loadAppData();
  }, []);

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
    
    // Cleanup: Cancel any pending requests when unmounting
    return () => {
      cancelGenerateRequest();
    };
  }, [loadChatSessions]);

  // Load messages when current session changes
  useEffect(() => {
    if (currentChatSessionId) {
      loadMessages(currentChatSessionId);
    }
  }, [currentChatSessionId, loadMessages]);

  useEffect(() => {
    // If no session is active, start a new one
    if (!currentChatSessionId && chatSessions.length === 0) {
      startNewChat();
    } else if (!currentChatSessionId && chatSessions.length > 0) {
      // If sessions exist but none is current, load the most recent one (safe array access)
      const mostRecentSession = chatSessions[0];
      if (mostRecentSession && mostRecentSession.id) {
        setCurrentChatSession(mostRecentSession.id);
      }
    }
  }, [currentChatSessionId, chatSessions.length, startNewChat, setCurrentChatSession]);

  const flatListRef = useRef<FlatList>(null);

  // Memoized scroll function for better performance
  const scrollToEnd = useCallback((animated: boolean = true) => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated });
    }, 50);
  }, []);

  // Handle keyboard showing - scroll to bottom of messages
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      scrollToEnd(true);
    });

    // Also listen for keyboard hiding to ensure smooth transition
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      scrollToEnd(false);
    });

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, [scrollToEnd]);

  const buildAIContextPrompt = (userPrompt: string): string => {
    if (!userProfile) return userPrompt;

    // Calculate stats from workouts
    const totalWorkouts = workouts.length;
    const thisWeekWorkouts = workouts.filter((w) => {
      const workoutDate = new Date(w.createdAt);
      const sevenDaysAgo = new Date(new Date().getTime() - 7 * 24 * 60 * 60 * 1000);
      return workoutDate >= sevenDaysAgo;
    }).length;

    // Calculate total volume
    let totalVolume = 0;
    workouts.forEach((workout) => {
      if (workout.exercises && Array.isArray(workout.exercises)) {
        workout.exercises.forEach((exercise) => {
          if (exercise.sets && Array.isArray(exercise.sets)) {
            exercise.sets.forEach((set) => {
              const weight = parseFloat(String(set.weight ?? 0)) || 0;
              const reps = parseFloat(String(set.reps ?? 0)) || 0;
              totalVolume += weight * reps;
            });
          }
        });
      }
    });

    // Get latest weight from history
    const latestWeight = appData?.weightHistory?.[0]?.weight || userProfile.weight;
    const latestWeightDate = appData?.weightHistory?.[0]?.date;

    // Get latest recovery data
    const latestRecovery = appData?.recoveryLogs?.[appData.recoveryLogs.length - 1];

    // Build detailed context
    const contextData = [
      `User Profile:`,
      `- Height: ${userProfile.height} cm`,
      `- Weight: ${latestWeight} kg${latestWeightDate ? ` (as of ${latestWeightDate})` : ''}`,
      `- Goal: ${userProfile.goal}`,
      ``,
      `Workout History:`,
      `- Total workouts: ${totalWorkouts}`,
      `- Workouts this week: ${thisWeekWorkouts}`,
      `- Total volume lifted: ${(totalVolume / 1000).toFixed(1)}K units`,
      ``,
    ].join('\n');

    let fullContext = contextData;

    if (appData?.personalRecords && appData.personalRecords.length > 0) {
      const topPRs = appData.personalRecords.slice(0, 5);
      fullContext += `Personal Records:\n`;
      topPRs.forEach((pr) => {
        fullContext += `- ${pr.exercise_name}: ${pr.weight}kg x ${pr.reps} reps\n`;
      });
      fullContext += `\n`;
    }

    if (latestRecovery) {
      fullContext += `Latest Recovery Data:\n`;
      fullContext += `- Sleep: ${latestRecovery.sleep_hours}h\n`;
      fullContext += `- Energy Level: ${latestRecovery.energy_level}/10\n`;
      fullContext += `- Muscle Soreness: ${latestRecovery.soreness_level}/10\n`;
      fullContext += `\n`;
    }

    if (appData?.weightHistory && appData.weightHistory.length > 1) {
      const firstWeight = appData.weightHistory[appData.weightHistory.length - 1]?.weight || 0;
      const lastWeight = appData.weightHistory[0]?.weight || firstWeight;
      const weightChange = lastWeight - firstWeight;
      fullContext += `Weight Progress: ${weightChange > 0 ? '+' : ''}${weightChange.toFixed(1)}kg over ${appData.weightHistory.length} entries\n`;
      fullContext += `\n`;
    }

    return `You are a friendly, knowledgeable fitness coach with detailed knowledge of this user's progress.

${fullContext}
STEP 1: Decide if the user explicitly wants a WORKOUT PLAN or not.
- If they clearly ask for a workout, training plan, routine, program, split, or specific exercises, generate a workout plan in JSON (see format below).
- If they ask about diet, nutrition, recovery, lifestyle, or general questions, respond conversationally in plain text (no JSON, no code fences).
- If they ask something non-fitness, answer briefly and politely in plain text.

WORKOUT RESPONSE FORMAT (only when they asked for a workout):
Wrap the JSON in \`\`\`json ... \`\`\` so it can be parsed. Use keys:
{
  "introMessage": string,
  "workoutPlan": [ { "name": string, "sets": number, "reps": string, "weight": string } ],
  "explanationAfterTable": string,
  "outroMessage": string
}
Keep it concise: 3-4 exercises with sets/reps/weight guidance.

NON-WORKOUT RESPONSES:
- Answer in friendly, helpful natural language using the user's data above to personalize your response.
- No JSON, no code fences, no tables. Keep it short and actionable.

User request: "${userPrompt.replace(/"/g, '\\"')}"`;
  };

  const sendMessageToGemini = async (prompt: string) => {
    setIsLoading(true);
    
    // Sanitize and limit input
    const sanitizedPrompt = prompt.trim().slice(0, 1000);
    if (!sanitizedPrompt) {
      setIsLoading(false);
      return;
    }
    
    // Add user message to current session immediately
    await addMessage('user', sanitizedPrompt); // Save user message to DB
    
    let botMessageText = "I apologize, but I'm having trouble generating a workout suggestion right now. Please try again later.";
    let botMessageContent: BotResponseContent | { response: string } | undefined;
    let parsedWorkout: WorkoutSuggestion | null = null; // Still needed for the "Go" button

    try {
      if (!userProfile) {
        throw new Error("User profile not loaded. Cannot generate workout.");
      }

      const fullPrompt = buildAIContextPrompt(sanitizedPrompt);

      const geminiResponse = await generateWorkoutSuggestion(fullPrompt);

      // Attempt to extract and parse JSON response - try multiple patterns
      let extractedJsonString: string | undefined;
      
      // Try ```json ... ``` format first
      let jsonMatch = geminiResponse.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch?.[1]) {
        extractedJsonString = jsonMatch[1];
      } else {
        // Try ``` ... ``` format (without 'json' label)
        jsonMatch = geminiResponse.match(/```\n([\s\S]*?)\n```/);
        if (jsonMatch?.[1]) {
          extractedJsonString = jsonMatch[1];
        } else {
          // Try to find JSON object directly {... } in response
          const objectMatch = geminiResponse.match(/\{[\s\S]*\}/);
          if (objectMatch?.[0]) {
            extractedJsonString = objectMatch[0];
          }
        }
      }

      try {
        if (extractedJsonString) {
          const jsonResponse = JSON.parse(extractedJsonString);

          // Check if it's a structured workout plan response
          if (jsonResponse.workoutPlan && Array.isArray(jsonResponse.workoutPlan) && 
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
          else if (jsonResponse.response) {
            botMessageText = jsonResponse.response;
            botMessageContent = { response: jsonResponse.response };
            setShowActionButtons(false);
          } else {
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
      try {
        await addMessage('bot', botMessageText, botMessageContent); // Save error message with structured content
      } catch (addMessageError) {
        console.error('Failed to save error message:', addMessageError);
      }
      setAlertState({ visible: true, title: 'Error', message: botMessageText });
    } finally {
      setIsLoading(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleSendMessage = () => {
    const trimmedMessage = inputMessage.trim();
    if (trimmedMessage === '') return;

    if (!userProfile) {
      setAlertState({ visible: true, title: 'Profile Missing', message: 'Please complete your profile in the Settings tab before using the chatbot.' });
      return;
    }

    sendMessageToGemini(trimmedMessage);
    setInputMessage('');
    setShowActionButtons(false); // Hide action buttons on new message
    setWorkoutSuggestion(null);
  };

  const handleGo = async () => {
    if (!workoutSuggestion) {
      setAlertState({ visible: true, title: 'No Workout', message: 'Please get a workout suggestion first.' });
      return;
    }
    try {
      await startWorkoutWithExercises(workoutSuggestion); // Use the new action
      router.push('/workout/current');
      // Clear chat after starting workout and navigation succeeds
      setWorkoutSuggestion(null);
      setShowActionButtons(false);
      await setCurrentChatSession(null); // Clear messages by setting current session to null
    } catch (e) {
      console.error("Error starting workout with suggestion:", e);
      setAlertState({ visible: true, title: 'Error', message: 'Could not start a new workout with the suggestion.' });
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
    <View>
      <Animated.View 
        entering={item.type === 'user' ? new SlideInRight().duration(300) : new SlideInLeft().duration(300)}
        style={[
          styles.messageBubble,
          item.type === 'user' ? styles.userBubble : styles.botBubble,
          { backgroundColor: item.type === 'user' ? theme.tint : theme.textInputBackground },
        ]}>
        {item.type === 'user' ? (
          <Text style={{ color: '#f0f0f0', letterSpacing: 0.5 }}>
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
      </Animated.View>
    </View>
  );

  const insets = useSafeAreaInsets(); // Get safe area insets

  const EmptyState = React.memo(({ theme, colorScheme, onSelectSuggestion }: { 
    theme: typeof Colors.light; 
    colorScheme: 'light' | 'dark';
    onSelectSuggestion: (label: string) => void;
  }) => {
    const bounceAnim = useSharedValue(0);

    useEffect(() => {
      bounceAnim.value = withSpring(1, { damping: 10, mass: 1, overshootClamping: false });
    }, [bounceAnim]); // Add bounceAnim to dependencies

    const bounceAnimStyle = useAnimatedStyle(() => ({
      transform: [{ scale: 0.8 + bounceAnim.value * 0.2 }],
    }));

    return (
    <ScrollView style={styles.emptyStateContainer} showsVerticalScrollIndicator={false}>
        <Animated.View style={styles.emptyStateContent} entering={FadeIn.duration(600)}>
          <Animated.View style={[styles.emptyIconCircle, bounceAnimStyle, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.1)' : 'rgba(10, 79, 6, 0.1)' }]}>
          <Ionicons name="fitness" size={64} color={theme.tint} />
        </Animated.View>

        <Animated.Text entering={FadeIn.duration(800)} style={[styles.emptyTitle, { color: theme.text }]}>Welcome to Your Trainer</Animated.Text>
        <Animated.Text entering={FadeIn.duration(900)} style={[styles.emptySubtitle, { color: theme.text }]}>
          Your personal fitness assistant for workouts, nutrition, recovery, and everything fitness-related
        </Animated.Text>

        <Animated.View entering={FadeIn.duration(1000)} style={styles.suggestionsContainer}>
          <Text style={[styles.suggestionsTitle, { color: theme.text }]}>Try asking me about:</Text>
          
          <View style={styles.suggestionList}>
            {[
              { icon: 'barbell' as const, label: 'Workout plans' },
              { icon: 'nutrition' as const, label: 'Diet & nutrition' },
              { icon: 'fitness-outline' as const, label: 'Chest workout' },
              { icon: 'body' as const, label: 'Leg day' },
              { icon: 'footsteps' as const, label: 'Upper body' },
              { icon: 'trophy' as const, label: 'Core exercises' },
            ].map((suggestion, index) => (
              <Animated.View
                key={index}
                entering={SlideInDown.delay(100 * (index + 1)).duration(600)}
                style={{ width: '48%' }}
              >
                <TouchableOpacity
                  style={[styles.suggestionItem, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.15)' : 'rgba(10, 79, 6, 0.15)' }]}
                  onPress={() => onSelectSuggestion(suggestion.label)}
                >
                  <Ionicons name={suggestion.icon} size={18} color={theme.tint} />
                  <Text style={[styles.suggestionText, { color: theme.text }]}>{suggestion.label}</Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeIn.duration(1100)} style={styles.tipsContainer}>
          <Text style={[styles.tipsTitle, { color: theme.text }]}>Tips:</Text>
          <View style={styles.tipList}>
            {[
              'Ask about workouts, diet, recovery, or any fitness topic',
              'Be specific about your goals and current fitness level',
              'Start workouts with the "Go" button or save tips for later',
            ].map((tip, index) => (
              <Animated.View
                key={index}
                entering={SlideInDown.delay(1200 + 100 * index).duration(600)}
                style={styles.tipItem}
              >
                <Ionicons name="checkmark-circle" size={20} color={theme.tint} />
                <Text style={[styles.tipText, { color: theme.text }]}>{tip}</Text>
              </Animated.View>
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </ScrollView>
    );
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {messages.length === 0 ? (
        <ScrollView 
          style={{ flex: 1 }} 
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <EmptyState theme={theme} colorScheme={colorScheme ?? 'light'} onSelectSuggestion={(label) => {
            Haptics.selectionAsync();
            setInputMessage(label);
            const timeoutId = setTimeout(() => {
              if (label.trim() && userProfile) {
                sendMessageToGemini(label);
                setShowActionButtons(false);
                setWorkoutSuggestion(null);
              }
            }, 100);
            return () => clearTimeout(timeoutId);
          }} />
        </ScrollView>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.messageList, { paddingBottom: 20 }]}
          scrollEnabled={true}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollToEnd(true)}
          onLayout={() => scrollToEnd(true)}
        />
      )}

      {isLoading && (
        <ActivityIndicator size="large" color={theme.tint} style={styles.loadingIndicator} />
      )}

      {showActionButtons && (
        <View style={[styles.actionButtonsContainer, { borderColor: theme.tabIconDefault }]}>
          <CustomButton title="Go" onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            handleGo();
          }} style={styles.actionButton} />
          <CustomButton title="No" onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            handleNo();
          }} style={styles.actionButton} />
        </View>
      )}

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={[styles.inputContainer, { borderColor: theme.tabIconDefault }]}>
          <TextInput
            style={[styles.textInput, { borderColor: theme.tabIconDefault, color: theme.text, backgroundColor: theme.textInputBackground }]}
            placeholder="Ask anything (workouts, diet, recovery, habits)"
            placeholderTextColor={theme.tabIconDefault}
            value={inputMessage}
            onChangeText={(text) => setInputMessage(text.slice(0, 1000))}
            onSubmitEditing={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              handleSendMessage();
            }}
            multiline
            maxLength={1000}
          />
          <CustomButton title="Send" onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            handleSendMessage();
          }} disabled={isLoading} style={styles.sendButton} />
        </View>
      </KeyboardAvoidingView>

      <ChatHistoryModal
        isVisible={isChatHistoryModalVisible}
        onClose={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setIsChatHistoryModalVisible(false);
        }}
      />

      <CustomAlert
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        type="error"
        onConfirm={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setAlertState({ visible: false, title: '', message: '' });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyStateContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyStateContent: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 32,
    lineHeight: 24,
  },
  suggestionsContainer: {
    width: '100%',
    marginBottom: 32,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  suggestionList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  tipsContainer: {
    width: '100%',
    marginBottom: 20,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  tipList: {
    gap: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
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