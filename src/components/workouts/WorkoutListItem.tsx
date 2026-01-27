import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import Card from '@/components/general/Card';
import CustomButton from '@/components/general/CustomButton';
import { View, Text } from '@/components/general/Themed';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { getBestSet } from '@/services/setService';
import { getWorkoutTotalWeight } from '@/services/workoutService';
import { useWorkouts } from '@/store';
import { WorkoutWithExercises } from '@/types/models';
import { getExerciseMetadata } from '@/utils/exerciseMetadata';
import { calculateDuration } from '@/utils/time';

type WorkoutListItem = {
  workout: WorkoutWithExercises;
};

export default function WorkoutListItem({ workout }: WorkoutListItem) {
  const deleteWorkout = useWorkouts((state) => state.deleteWorkout);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];
  const [metaMap, setMetaMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    (async () => {
      try {
        const entries = await Promise.all(
          workout.exercises.map(async (ex) => {
            try {
              return [ex.name, (await getExerciseMetadata(ex.name)).usesTime];
            } catch (error) {
              console.error(`Failed to load metadata for ${ex.name}:`, error);
              return [ex.name, false]; // Default to non-time exercise on error
            }
          })
        );
        setMetaMap(Object.fromEntries(entries));
      } catch (error) {
        console.error('Failed to load exercise metadata:', error);
        // Set empty metaMap on catastrophic failure - exercises will default to 'reps'
        setMetaMap({});
      }
    })();
  }, [workout.id]); // Only re-run when workout ID changes, not entire exercises array

  const handleDelete = async () => {
    if (workout && workout.id) {
      await deleteWorkout(workout.id);
    }
  };

  const renderRightActions = () => (
    <CustomButton
      onPress={handleDelete}
      title="Delete"
      type="link"
      style={{ width: 'auto', padding: 10, paddingHorizontal: 15 }}
      color="crimson"
    />
  );

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <Card
        title={dayjs(workout.createdAt).format('HH:mm dddd, D MMM')}
        href={`/workout/${workout.id}`}
        style={{ gap: 8 }}
      >
        <View style={styles.row}>
          <Text style={styles.label}>Exercise</Text>
          <Text style={styles.label}>Best set</Text>
        </View>

        {workout.exercises.map((exercise) => {
          const bestSet = getBestSet(exercise.sets);
          const usesTime = metaMap[exercise.name] || false;
          return (
            <View key={exercise.id} style={styles.row}>
              <Text style={{ color: theme.tabIconDefault }}>
                {exercise.sets.length} x {exercise.name}
              </Text>
              {bestSet && (
                <Text style={{ color: theme.tabIconDefault }}>
                  {bestSet.reps}{' '}
                  {bestSet.weight ? `x ${bestSet.weight} kg` : usesTime ? 'secs' : 'reps'}
                </Text>
              )}
            </View>
          );
        })}

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.tabIconDefault }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <FontAwesome5 name="clock" size={16} color={theme.tabIconDefault} />
            <Text style={{ color: theme.tabIconDefault }}>
              {calculateDuration(workout.createdAt, workout.finishedAt)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <FontAwesome5 name="weight-hanging" size={16} color={theme.tabIconDefault} />
            <Text style={{ color: theme.tabIconDefault }}>
              {getWorkoutTotalWeight(workout)} kg
            </Text>
          </View>
        </View>
      </Card>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    gap: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 10,
    paddingTop: 10,
  },
});
