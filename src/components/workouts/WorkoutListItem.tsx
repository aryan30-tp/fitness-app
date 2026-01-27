import Card from '@/components/general/Card';
import { View, Text } from '@/components/general/Themed';
import { StyleSheet } from 'react-native';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { WorkoutWithExercises } from '@/types/models';
import dayjs from 'dayjs';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import { getBestSet } from '@/services/setService';
import { getWorkoutTotalWeight } from '@/services/workoutService';
import { calculateDuration } from '@/utils/time';
import CustomButton from '@/components/general/CustomButton';
import { useWorkouts } from '@/store';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import exercisesList from '@/data/exercises';

type WorkoutListItem = {
  workout: WorkoutWithExercises;
};

export default function WorkoutListItem({ workout }: WorkoutListItem) {
  const deleteWorkout = useWorkouts((state) => state.deleteWorkout);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const handleDelete = async () => {
    await deleteWorkout(workout.id);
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
          const exerciseMetadata = exercisesList.find(ex => ex.name === exercise.name) || {};
          const usesTime = (exerciseMetadata as any)?.usesTime || false;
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
