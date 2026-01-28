import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Switch, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Keyboard, ActivityIndicator } from 'react-native';
import Animated, { FadeIn, SlideInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { BMIProgressChart } from '@/components/general/BMIProgressChart';
import { CustomAlert } from '@/components/general/CustomAlert';
import CustomButton from '@/components/general/CustomButton';
import { WalkthroughModal } from '@/components/general/WalkthroughModal';
import Colors from '@/constants/Colors';
import { getDB } from '@/db';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { deleteWorkout as deleteWorkoutService } from '@/services/workoutService';
import { useProfile, useWorkouts, useChat } from '@/store';



export default function SettingsScreen() {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const userProfile = useProfile((state) => state.userProfile);
  const saveUserProfile = useProfile((state) => state.saveUserProfile);
  const deleteUserProfile = useProfile((state) => state.deleteUserProfile);
  const themePreference = useProfile((state) => state.themePreference);
  const setThemePreference = useProfile((state) => state.setThemePreference);

  const workouts = useWorkouts((state) => state.workouts);
  const currentWorkout = useWorkouts((state) => state.currentWorkout);
  const loadWorkouts = useWorkouts((state) => state.loadWorkouts);

  const deleteAllChatHistory = useChat((state) => state.deleteAllChatHistory);

  const [height, setHeight] = useState(userProfile?.height?.toString() || '');
  const [weight, setWeight] = useState(userProfile?.weight?.toString() || '');
  const [goal, setGoal] = useState<'cutting' | 'bulking'>(userProfile?.goal || 'cutting');
  const [selectedTheme, setSelectedTheme] = useState(themePreference);
  const [showBMIChart, setShowBMIChart] = useState(false);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'info' | 'success' | 'error' | 'confirm'>('info');
  const [confirmAction, setConfirmAction] = useState<() => void>(() => () => {});
  const [refreshKey, setRefreshKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [heightError, setHeightError] = useState('');
  const [weightError, setWeightError] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [hapticFeedbackEnabled, setHapticFeedbackEnabled] = useState(userProfile?.hapticFeedbackEnabled !== false);


  useEffect(() => {
    if (userProfile) {
      setHeight(userProfile.height.toString());
      setWeight(userProfile.weight.toString());
      setGoal(userProfile.goal);
      setHapticFeedbackEnabled(userProfile.hapticFeedbackEnabled !== false);
    }
  }, [userProfile]);

  useEffect(() => {
    setSelectedTheme(themePreference);
  }, [themePreference]);

  const handleSaveProfile = async () => {
    if (!height || !weight || !goal) {
      setAlertTitle('Incomplete');
      setAlertMessage('Please fill in all fields.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }

    const parsedHeight = parseFloat(height);
    const parsedWeight = parseFloat(weight);

    // Validate parsed values
    if (isNaN(parsedHeight) || isNaN(parsedWeight)) {
      setAlertTitle('Invalid Input');
      setAlertMessage('Height and weight must be valid numbers.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }

    if (parsedHeight <= 0 || parsedHeight > 300) {
      setAlertTitle('Invalid Height');
      setAlertMessage('Height must be between 1 and 300 cm.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }

    if (parsedWeight <= 0 || parsedWeight > 500) {
      setAlertTitle('Invalid Weight');
      setAlertMessage('Weight must be between 1 and 500 kg.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }

    Keyboard.dismiss();
    setIsSaving(true);

    try {
      await saveUserProfile({ 
        ...userProfile,
        height: parsedHeight, 
        weight: parsedWeight, 
        goal,
        hapticFeedbackEnabled
      });
      setAlertTitle('Saved');
      setAlertMessage('Profile updated successfully.');
      setAlertType('success');
      setAlertVisible(true);
    } catch (error) {
      console.error('Failed to save profile:', error);
      setAlertTitle('Error');
      setAlertMessage('Failed to save profile. Please try again.');
      setAlertType('error');
      setAlertVisible(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetApp = async () => {
    // Resets entire app: clears all workouts, exercises, sets, weight history, custom exercises,
    // muscle groups, personal records, WORKOUT TEMPLATES, recovery logs, user profile, and chat history
    setAlertTitle('Reset App');
    setAlertMessage('This will clear all workout history, templates, and profile data. Continue?');
    setAlertType('confirm');
    setConfirmAction(() => async () => {
      setAlertVisible(false);
      try {
        const db = await getDB();
        await db.runAsync('DELETE FROM workouts');
        await db.runAsync('DELETE FROM exercises');
        await db.runAsync('DELETE FROM sets');
        await db.runAsync('DELETE FROM weight_history');
        await db.runAsync('DELETE FROM custom_exercises');
        await db.runAsync('DELETE FROM custom_muscle_groups');
        await db.runAsync('DELETE FROM personal_records');
        await db.runAsync('DELETE FROM workout_templates');
        await db.runAsync('DELETE FROM recovery_logs');

        await deleteUserProfile();
        await deleteAllChatHistory();
        useWorkouts.setState({ currentWorkout: null, workouts: [] });
        await loadWorkouts();
        setRefreshKey(prev => prev + 1);

        setAlertTitle('Reset complete');
        setAlertMessage('App data cleared. Please restart for full effect.');
        setAlertType('success');
        setAlertVisible(true);
      } catch (error) {
        console.error('Failed to reset app:', error);
        setAlertTitle('Error');
        setAlertMessage('Failed to reset app. Please try again.');
        setAlertType('error');
        setAlertVisible(true);
      }
    });
    setAlertVisible(true);
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView 
        style={[styles.container, { backgroundColor: theme.background }]} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        confirmText={alertType === 'confirm' ? 'Reset' : 'OK'}
        cancelText="Cancel"
        onConfirm={() => {
          if (alertType === 'confirm') {
            confirmAction();
          } else {
            setAlertVisible(false);
          }
        }}
        onCancel={() => setAlertVisible(false)}
      />
      <Animated.Text entering={FadeIn.duration(600)} style={[styles.title, { color: theme.text }]}>Settings</Animated.Text>

      {/* BMI Progress Chart */}
      <Animated.View entering={SlideInDown.duration(600)} style={styles.section}>
        <TouchableOpacity 
          style={styles.expandableHeader}
          onPress={() => setShowBMIChart(!showBMIChart)}
          activeOpacity={0.7}
        >
          <View style={styles.expandableHeaderContent}>
            <Ionicons name="stats-chart" size={24} color={theme.tint} />
            <Text style={[styles.sectionTitle, { color: theme.text, flex: 1, marginBottom: 0 }]}>BMI Progress</Text>
            <Animated.View style={{
              transform: [{
                rotate: showBMIChart ? '180deg' : '0deg'
              }]
            }}>
              <Ionicons 
                name="chevron-down"
                size={24} 
                color={theme.text} 
              />
            </Animated.View>
          </View>
        </TouchableOpacity>
        {showBMIChart && (
          <Animated.View entering={FadeIn.duration(500)} style={styles.chartContainer}>
            {userProfile && (
              <View style={{ alignItems: 'center', marginBottom: 15 }}>
                <Text style={[styles.label, { color: theme.text }]}>Current BMI:</Text>
                <Text style={[styles.sectionTitle, { color: theme.tint, marginBottom: 0 }]}>
                  {(userProfile.weight / ((userProfile.height / 100) ** 2)).toFixed(1)}
                </Text>
              </View>
            )}
            <BMIProgressChart key={refreshKey} />
          </Animated.View>
        )}
      </Animated.View>

      {/* Theme Switching */}
      <Animated.View entering={SlideInDown.delay(100).duration(600)} style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Theme</Text>
        <Picker
          selectedValue={selectedTheme}
          onValueChange={(itemValue) => setThemePreference(itemValue)}
          style={[styles.picker, { color: theme.text, backgroundColor: theme.textInputBackground }]}
          itemStyle={{ color: theme.text }}
        >
          <Picker.Item label="System" value="system" />
          <Picker.Item label="Light" value="light" />
          <Picker.Item label="Dark" value="dark" />
        </Picker>
      </Animated.View>

      {/* Haptic Feedback */}
      <Animated.View entering={SlideInDown.delay(150).duration(600)} style={styles.section}>
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.text }]}>Haptic Feedback</Text>
          <View style={styles.switchContainer}>
            <Switch
              value={hapticFeedbackEnabled}
              onValueChange={async (value) => {
                setHapticFeedbackEnabled(value);
                if (value) {
                  try {
                    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  } catch (e) {}
                }
                // Save immediately to database
                try {
                  await saveUserProfile({ 
                    ...userProfile,
                    height: userProfile?.height || 0,
                    weight: userProfile?.weight || 0,
                    goal: userProfile?.goal || 'cutting',
                    hapticFeedbackEnabled: value
                  });
                } catch (error) {
                  console.error('Failed to save haptic setting:', error);
                }
              }}
              trackColor={{ false: '#767577', true: theme.tint }}
              thumbColor={hapticFeedbackEnabled ? theme.tint : '#f4f3f4'}
            />
            <Text style={[styles.helpText, { color: theme.tabIconDefault }]}>
              {hapticFeedbackEnabled ? 'Enabled' : 'Disabled'}
            </Text>
          </View>
        </View>
      </Animated.View>

      {/* User Profile */}
      <Animated.View entering={SlideInDown.delay(200).duration(600)} style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Profile</Text>
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.text }]}>Height (cm):</Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: heightError ? 'crimson' : theme.tabIconDefault,
                color: theme.text,
                backgroundColor: theme.textInputBackground,
                borderWidth: heightError ? 2 : 1,
              },
            ]}
            keyboardType="decimal-pad"
            value={height}
            onChangeText={(value) => {
              const cleaned = value.replace(/[^0-9.]/g, '');
              setHeight(cleaned);
              
              // Inline validation
              if (cleaned) {
                const h = parseFloat(cleaned);
                if (isNaN(h) || h <= 0) {
                  setHeightError('Must be a positive number');
                } else if (h > 300) {
                  setHeightError('Must be 300 cm or less');
                } else {
                  setHeightError('');
                }
              } else {
                setHeightError('');
              }
            }}
            placeholder="e.g., 175"
            placeholderTextColor={theme.tabIconDefault}
            maxLength={3}
          />
          {heightError && (
            <Text style={{ color: 'crimson', fontSize: 12, marginTop: 4 }}>
              {heightError}
            </Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.text }]}>Weight (kg):</Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: weightError ? 'crimson' : theme.tabIconDefault,
                color: theme.text,
                backgroundColor: theme.textInputBackground,
                borderWidth: weightError ? 2 : 1,
              },
            ]}
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={(value) => {
              const cleaned = value.replace(/[^0-9.]/g, '');
              setWeight(cleaned);
              
              // Inline validation
              if (cleaned) {
                const w = parseFloat(cleaned);
                if (isNaN(w) || w <= 0) {
                  setWeightError('Must be a positive number');
                } else if (w > 500) {
                  setWeightError('Must be 500 kg or less');
                } else {
                  setWeightError('');
                }
              } else {
                setWeightError('');
              }
            }}
            placeholder="e.g., 70"
            placeholderTextColor={theme.tabIconDefault}
            maxLength={3}
          />
          {weightError && (
            <Text style={{ color: 'crimson', fontSize: 12, marginTop: 4 }}>
              {weightError}
            </Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: theme.text }]}>Goal:</Text>
          <Picker
            selectedValue={goal}
            onValueChange={(itemValue: 'cutting' | 'bulking') => setGoal(itemValue)}
            style={[styles.picker, { color: theme.text, backgroundColor: theme.textInputBackground }]}
            itemStyle={{ color: theme.text }}
          >
            <Picker.Item label="Cutting" value="cutting" />
            <Picker.Item label="Bulking" value="bulking" />
          </Picker>
        </View>
        <CustomButton 
          title={isSaving ? "Saving..." : "Save Profile Changes"} 
          onPress={handleSaveProfile}
          disabled={isSaving}
        />
      </Animated.View>

      {/* Tutorial */}
      <Animated.View entering={SlideInDown.delay(300).duration(600)} style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Tutorial</Text>
        <CustomButton title="Show Tutorial" onPress={() => setShowWalkthrough(true)} type="outline" />
      </Animated.View>

      {/* FAQs */}
      <Animated.View entering={SlideInDown.delay(350).duration(600)} style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>FAQs</Text>
        
        <TouchableOpacity 
          style={[styles.faqItem, { backgroundColor: theme.textInputBackground, borderColor: theme.tabIconDefault }]}
          onPress={() => setExpandedFaq(expandedFaq === 0 ? null : 0)}
          activeOpacity={0.7}
        >
          <View style={styles.faqHeader}>
            <Text style={[styles.faqQuestion, { color: theme.text }]}>How do I log a workout?</Text>
            <Ionicons 
              name={expandedFaq === 0 ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={theme.text} 
            />
          </View>
          {expandedFaq === 0 && (
            <Animated.View entering={FadeIn.duration(300)}>
              <Text style={[styles.faqAnswer, { color: theme.tabIconDefault }]}>
                Tap "Start new workout" on the Home tab, add exercises, and log your sets with weight and reps. Finish the workout when done.
              </Text>
            </Animated.View>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.faqItem, { backgroundColor: theme.textInputBackground, borderColor: theme.tabIconDefault }]}
          onPress={() => setExpandedFaq(expandedFaq === 1 ? null : 1)}
          activeOpacity={0.7}
        >
          <View style={styles.faqHeader}>
            <Text style={[styles.faqQuestion, { color: theme.text }]}>What is a workout template?</Text>
            <Ionicons 
              name={expandedFaq === 1 ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={theme.text} 
            />
          </View>
          {expandedFaq === 1 && (
            <Animated.View entering={FadeIn.duration(300)}>
              <Text style={[styles.faqAnswer, { color: theme.tabIconDefault }]}>
                Templates let you save workout routines. Tap "Save" on any completed workout card, or create custom templates from the Home tab.
              </Text>
            </Animated.View>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.faqItem, { backgroundColor: theme.textInputBackground, borderColor: theme.tabIconDefault }]}
          onPress={() => setExpandedFaq(expandedFaq === 2 ? null : 2)}
          activeOpacity={0.7}
        >
          <View style={styles.faqHeader}>
            <Text style={[styles.faqQuestion, { color: theme.text }]}>How does the AI Trainer work?</Text>
            <Ionicons 
              name={expandedFaq === 2 ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={theme.text} 
            />
          </View>
          {expandedFaq === 2 && (
            <Animated.View entering={FadeIn.duration(300)}>
              <Text style={[styles.faqAnswer, { color: theme.tabIconDefault }]}>
                The Trainer tab uses AI to create personalized workout plans, answer fitness questions, and provide nutrition advice based on your profile and progress.
              </Text>
            </Animated.View>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.faqItem, { backgroundColor: theme.textInputBackground, borderColor: theme.tabIconDefault }]}
          onPress={() => setExpandedFaq(expandedFaq === 3 ? null : 3)}
          activeOpacity={0.7}
        >
          <View style={styles.faqHeader}>
            <Text style={[styles.faqQuestion, { color: theme.text }]}>What is Total Volume?</Text>
            <Ionicons 
              name={expandedFaq === 3 ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={theme.text} 
            />
          </View>
          {expandedFaq === 3 && (
            <Animated.View entering={FadeIn.duration(300)}>
              <Text style={[styles.faqAnswer, { color: theme.tabIconDefault }]}>
                Total Volume = Sets × Reps × Weight. It measures total weight moved during workouts and helps track training intensity over time.
              </Text>
            </Animated.View>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.faqItem, { backgroundColor: theme.textInputBackground, borderColor: theme.tabIconDefault }]}
          onPress={() => setExpandedFaq(expandedFaq === 4 ? null : 4)}
          activeOpacity={0.7}
        >
          <View style={styles.faqHeader}>
            <Text style={[styles.faqQuestion, { color: theme.text }]}>How often should I update my weight?</Text>
            <Ionicons 
              name={expandedFaq === 4 ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={theme.text} 
            />
          </View>
          {expandedFaq === 4 && (
            <Animated.View entering={FadeIn.duration(300)}>
              <Text style={[styles.faqAnswer, { color: theme.tabIconDefault }]}>
                The app prompts you monthly to update weight and height for accurate BMI tracking and personalized recommendations.
              </Text>
            </Animated.View>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.faqItem, { backgroundColor: theme.textInputBackground, borderColor: theme.tabIconDefault }]}
          onPress={() => setExpandedFaq(expandedFaq === 5 ? null : 5)}
          activeOpacity={0.7}
        >
          <View style={styles.faqHeader}>
            <Text style={[styles.faqQuestion, { color: theme.text }]}>How do I delete workouts or exercises?</Text>
            <Ionicons 
              name={expandedFaq === 5 ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={theme.text} 
            />
          </View>
          {expandedFaq === 5 && (
            <Animated.View entering={FadeIn.duration(300)}>
              <Text style={[styles.faqAnswer, { color: theme.tabIconDefault }]}>
                Swipe left on any workout card, exercise, or set to reveal the delete button. This works throughout the app. Even the finish button in exercise page can be swiped left to reveal the delete button to delete all exercises
              </Text>
            </Animated.View>
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* Reset App */}
      <Animated.View entering={SlideInDown.delay(400).duration(600)} style={styles.section}>
        <CustomButton title="Reset App" onPress={handleResetApp} />
      </Animated.View>

      {/* App Version */}
      <Animated.View entering={SlideInDown.delay(500).duration(600)} style={[styles.section, { alignItems: 'center' }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>About</Text>
        <Text style={[styles.versionText, { color: theme.tabIconDefault }]}>Version 1.0.0</Text>
        <Text style={[styles.creditsText, { color: theme.tabIconDefault }]}>Created by Aryan Agrawal</Text>
      </Animated.View>
      </ScrollView>
      <WalkthroughModal 
        visible={showWalkthrough} 
        onComplete={() => setShowWalkthrough(false)} 
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
    gap: 10,
  },
  expandableHeader: {
    marginBottom: 10,
  },
  expandableHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chartContainer: {
    marginTop: 10,
    minHeight: 300,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  versionText: {
    fontSize: 14,
    marginTop: 5,
  },
  creditsText: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    width: '100%',
  },
  picker: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 8,
  },
  faqItem: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  faqAnswer: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  helpText: {
    fontSize: 14,
    marginLeft: 10,
  }
});