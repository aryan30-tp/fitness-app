import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import Card from '@/components/general/Card';
import { View, Text } from '@/components/general/Themed';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { getBestSet } from '@/services/setService';
import { ExerciseWithSets } from '@/types/models';
import { getExerciseMetadata } from '@/utils/exerciseMetadata';

type WorkoutExerciseItem = {
  exercise: ExerciseWithSets;
};

export default function WorkoutExerciseItem({ exercise }: WorkoutExerciseItem) {
  const bestSet = getBestSet(exercise.sets);
  const [usesTime, setUsesTime] = useState(false);
  const colorScheme = usePreferredColorScheme();

  useEffect(() => {
    (async () => {
      const meta = await getExerciseMetadata(exercise.name);
      setUsesTime(meta.usesTime);
    })();
  }, [exercise.name]);

  return (
    <Card title={exercise.name}>
      {exercise.sets.map((exerciseSet, index) => (
        <View
          key={exerciseSet.id}
          style={[
            styles.setRow,
            {
              backgroundColor:
                exerciseSet.id === bestSet?.id
                  ? Colors[colorScheme].tint + '50'
                  : 'transparent',
            },
          ]}
        >
          <Text style={styles.setIndex}>{index + 1}</Text>
          <Text style={styles.setInfo}>
            {exerciseSet.reps}{' '}
            {exerciseSet.weight ? `x ${exerciseSet.weight} kg` : usesTime ? 'secs' : 'reps'}
          </Text>
          {exerciseSet.oneRM ? (
            <Text style={styles.setOneRm}>
              {Math.floor(exerciseSet.oneRM)} kg
            </Text>
          ) : null}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  setRow: {
    flexDirection: 'row',
    gap: 15,
    padding: 8,
  },
  setIndex: {
    fontSize: 16,
    color: 'gray',
  },
  setInfo: {
    fontSize: 16,
  },
  setOneRm: {
    fontSize: 16,
    marginLeft: 'auto',
    fontWeight: 'bold',
  },
});
