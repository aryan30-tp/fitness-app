import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState, useEffect } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import Animated, { FadeIn, SlideInDown, SlideInUp } from 'react-native-reanimated';

import { CustomAlert } from '@/components/general/CustomAlert';
import CustomButton from '@/components/general/CustomButton';
import { WorkoutListSkeleton } from '@/components/general/SkeletonLoader';
import { View, Text } from '@/components/general/Themed';
import { WalkthroughModal } from '@/components/general/WalkthroughModal';
import { WeeklyUpdateModal } from '@/components/general/WeeklyUpdateModal';
import WorkoutListItem from '@/components/workouts/WorkoutListItem';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useWorkouts, useProfile } from '@/store';


export default function HomeScreen() {
  const currentWorkout = useWorkouts((state) => state.currentWorkout);
  const startWorkout = useWorkouts((state) => state.startWorkout);
  const workouts = useWorkouts((state) => state.workouts);
  const loadWorkouts = useWorkouts((state) => state.loadWorkouts);
  const colorScheme = usePreferredColorScheme();
  
  const userProfile = useProfile((state) => state.userProfile);
  const saveUserProfile = useProfile((state) => state.saveUserProfile);
  const [showWeeklyModal, setShowWeeklyModal] = useState(false);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [customAlert, setCustomAlert] = useState<{ visible: boolean; type?: 'info' | 'success' | 'error' | 'confirm'; title: string; message?: string }>({ visible: false, type: 'info', title: '', message: '' });

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        try {
          await loadWorkouts();
          // Mark initial load as complete after a short delay to ensure splash finishes
          setTimeout(() => setInitialLoadComplete(true), 3000);
        } catch (e) {
          console.error('Could not load workouts:', e);
          setTimeout(() => setInitialLoadComplete(true), 3000);
        }
      };
      load();
    }, [loadWorkouts])
  );

  // Check if weekly update is needed - only after initial load
  useEffect(() => {
    if (!userProfile || !initialLoadComplete) return;

    // Show walkthrough if user hasn't seen it yet
    if (!userProfile.hasSeenWalkthrough) {
      setShowWalkthrough(true);
      return;
    }

    // If the user has never logged an update, don't prompt on first login
    if (!userProfile.lastWeightHeightUpdate) return;

    const oneWeekInMs = 7 * 24 * 60 * 60 * 1000;
    const lastUpdate = userProfile.lastWeightHeightUpdate || 0;
    const now = Date.now();

    if (now - lastUpdate >= oneWeekInMs) {
      setShowWeeklyModal(true);
    }
  }, [userProfile, initialLoadComplete]);

  const handleWalkthroughComplete = async () => {
    if (userProfile) {
      await saveUserProfile({
        ...userProfile,
        hasSeenWalkthrough: true,
      });
    }
    setShowWalkthrough(false);
  };

  const handleWeeklyUpdate = async (weight: number, height: number) => {
    if (!userProfile) return;

    // Hide the prompt immediately, then show the alert result
    setShowWeeklyModal(false);

    try {
      await saveUserProfile({
        ...userProfile,
        weight,
        height,
        lastWeightHeightUpdate: Date.now(),
      });
      setCustomAlert({ visible: true, type: 'success', title: 'Success', message: 'Your profile has been updated!' });
    } catch (e) {
      setCustomAlert({ visible: true, type: 'error', title: 'Error', message: 'Could not update profile.' });
    }
  };

  const estimateCalories = (workout: typeof workouts[number]) => {
    if (!workout.finishedAt || !workout.createdAt) return 0;
    const minutesDiff = dayjs(workout.finishedAt).diff(dayjs(workout.createdAt), 'minute', true);
    const minutes = Math.max(0, minutesDiff);
    const weight = userProfile?.weight || 70; // fallback if profile missing
    const MET = 6; // moderate strength training estimate
    const calories = (MET * 3.5 * weight / 200) * minutes;
    return Math.round(Math.max(0, calories));
  };

  const totalCalories = workouts
    .filter(w => w.finishedAt && w.createdAt)
    .reduce((sum, w) => sum + estimateCalories(w), 0);

  const handleDismissWeeklyModal = async () => {
    // Update the timestamp so it doesn't show again immediately
    if (userProfile) {
      await saveUserProfile({
        ...userProfile,
        lastWeightHeightUpdate: Date.now(),
      });
    }
    setShowWeeklyModal(false);
  };

  const onStartWorkout = async () => {
    try {
      await startWorkout();
      router.push('/workout/current');
    } catch (e) {
      console.error('Could not start workout:', e);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: 'transparent',
      }}
    >
      <WalkthroughModal
        visible={showWalkthrough}
        onComplete={handleWalkthroughComplete}
      />
      <CustomAlert
        visible={customAlert.visible}
        type={customAlert.type}
        title={customAlert.title}
        message={customAlert.message}
        onCancel={() => setCustomAlert({ ...customAlert, visible: false })}
      />
      {userProfile && (
        <WeeklyUpdateModal
          visible={showWeeklyModal}
          currentProfile={userProfile}
          onUpdate={handleWeeklyUpdate}
          onDismiss={handleDismissWeeklyModal}
        />
      )}

      <View style={styles.header}>
        <Animated.Text entering={FadeIn.duration(600)} style={styles.headerTitle}>Home</Animated.Text>
        {workouts.length > 0 && (
          <Animated.View entering={FadeIn.delay(200).duration(600)} style={styles.statsRow}>
            <Animated.View entering={SlideInDown.delay(300).duration(600)} style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.15)' : 'rgba(10, 79, 6, 0.15)' }]}>
              <Ionicons name="barbell" size={20} color={Colors[colorScheme].tint} />
              <Text style={styles.statNumber}>{workouts.length}</Text>
              <Text style={styles.statLabel}>Workouts</Text>
            </Animated.View>
            <Animated.View entering={SlideInDown.delay(400).duration(600)} style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.15)' : 'rgba(10, 79, 6, 0.15)' }]}>
              <Ionicons name="flame" size={20} color={Colors[colorScheme].tint} />
              <Text style={styles.statNumber}>{workouts.reduce((sum, w) => sum + (w.exercises?.length || 0), 0)}</Text>
              <Text style={styles.statLabel}>Exercises</Text>
            </Animated.View>
            <Animated.View entering={SlideInDown.delay(500).duration(600)} style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.15)' : 'rgba(10, 79, 6, 0.15)' }]}>
              <Ionicons name="flame-outline" size={20} color={Colors[colorScheme].tint} />
              <Text style={styles.statNumber}>{totalCalories}</Text>
              <Text style={styles.statLabel}>Calories</Text>
            </Animated.View>
          </Animated.View>
        )}
      </View>
      
      <View style={styles.content}>
        {workouts.length > 0 && (
          <Animated.View entering={FadeIn.delay(400).duration(600)} style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Workouts</Text>
            <Ionicons name="time-outline" size={18} color={Colors[colorScheme].tint} />
          </Animated.View>
        )}

        <FlatList
          data={workouts}
          contentContainerStyle={{ gap: 8, paddingBottom: 20 }}
          renderItem={({ item }) => <WorkoutListItem workout={item} />}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Animated.View entering={SlideInUp.delay(300).duration(600)} style={styles.buttonContainer}>
              {currentWorkout ? (
                <Link href="/workout/current" asChild>
                  <CustomButton title="Resume workout" />
                </Link>
              ) : (
                <CustomButton title="Start new workout" onPress={onStartWorkout} />
              )}
            </Animated.View>
          }
          ListEmptyComponent={
            !initialLoadComplete ? (
              <WorkoutListSkeleton />
            ) : (
              <View style={styles.emptyContainer}>
                <View style={[styles.emptyIconCircle, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.1)' : 'rgba(10, 79, 6, 0.1)' }]}>
                  <Ionicons name="fitness" size={64} color={Colors[colorScheme].tint} />
                </View>
                <Text style={styles.emptyTitle}>Ready to Transform?</Text>
                <Text style={styles.emptyText}>
                  Your fitness journey starts with a single workout. Let's make it count!
                </Text>
                <View style={styles.tipsContainer}>
                  <View style={styles.tipRow}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors[colorScheme].tint} />
                    <Text style={styles.tipText}>Track your progress effortlessly</Text>
                  </View>
                  <View style={styles.tipRow}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors[colorScheme].tint} />
                    <Text style={styles.tipText}>Get AI-powered workout suggestions</Text>
                  </View>
                  <View style={styles.tipRow}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors[colorScheme].tint} />
                    <Text style={styles.tipText}>Build strength consistently</Text>
                  </View>
                </View>
              </View>
            )
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: 'transparent',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
  },
  content: {
    flex: 1,
    paddingHorizontal: 10,
    backgroundColor: 'transparent',
  },
  buttonContainer: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
    paddingVertical: 8,
    backgroundColor: 'transparent',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 30,
    backgroundColor: 'transparent',
  },
  emptyIconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 24,
    marginBottom: 32,
  },
  tipsContainer: {
    gap: 12,
    alignSelf: 'stretch',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  tipText: {
    fontSize: 15,
    flex: 1,
    opacity: 0.8,
  },
});
