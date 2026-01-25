import { Link, router, useFocusEffect } from 'expo-router';
import { View } from '@/components/general/Themed';
import CustomButton from '@/components/general/CustomButton';
import WorkoutListItem from '@/components/workouts/WorkoutListItem';
import { FlatList, Alert } from 'react-native';
import { useWorkouts } from '@/store';
import { useCallback } from 'react';

export default function HomeScreen() {
  const currentWorkout = useWorkouts((state) => state.currentWorkout);
  const startWorkout = useWorkouts((state) => state.startWorkout);
  const workouts = useWorkouts((state) => state.workouts);
  const loadWorkouts = useWorkouts((state) => state.loadWorkouts);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        try {
          await loadWorkouts();
        } catch (e) {
          Alert.alert('Error', 'Could not load workouts.');
        }
      };
      load();
    }, [loadWorkouts])
  );

  const onStartWorkout = async () => {
    try {
      await startWorkout();
      router.push('/workout/current');
    } catch (e) {
      Alert.alert('Error', 'Could not start a new workout.');
    }
  };

  return (
    <View
      style={{
        flex: 1,
        gap: 10,
        padding: 10,
        backgroundColor: 'transparent',
      }}
    >
      {currentWorkout ? (
        <Link href="/workout/current" asChild>
          <CustomButton title="Resume workout" />
        </Link>
      ) : (
        <CustomButton title="Start new workout" onPress={onStartWorkout} />
      )}

      <FlatList
        data={workouts}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => <WorkoutListItem workout={item} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
