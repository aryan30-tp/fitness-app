import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Keyboard } from 'react-native';

import Card from '@/components/general/Card';
import { View, Text } from '@/components/general/Themed';
import { useWorkouts } from '@/store';
import { ExerciseSet, ExerciseWithSets } from '@/types/models';
import { getExerciseMetadata } from '@/utils/exerciseMetadata';

import CustomButton from '../general/CustomButton';



import SetItem from './SetItem';

 type WorkoutExerciseItemProps = {
   exercise: ExerciseWithSets;
 };

 export default function WorkoutExerciseItem({ exercise }: WorkoutExerciseItemProps) {
   const addSet = useWorkouts((state) => state.addSet);
   const [usesTime, setUsesTime] = useState(false);
   const [requiresWeight, setRequiresWeight] = useState(true);

   useEffect(() => {
     let isMounted = true;
     (async () => {
       const meta = await getExerciseMetadata(exercise.name);
       if (isMounted) {
         setUsesTime(meta.usesTime);
         setRequiresWeight(meta.requiresWeight);
       }
     })();
     return () => { isMounted = false; };
   }, [exercise.name]);

   return (
    <Card title={exercise.name}>
      {exercise.sets.length > 0 && (
        <View style={styles.header}>
          <Text style={styles.setNumber}>Set</Text>
          {requiresWeight ? <Text style={styles.setInfo}>kg</Text> : null}
          <Text style={styles.setInfo}>{usesTime ? 'Time (s)' : 'Reps'}</Text>
        </View>
      )}
      <View style={{ gap: 5 }}>
        {exercise.sets.map((item, index) => (
          <SetItem 
            key={item.id} 
            index={index} 
            set={item}
            usesTime={usesTime}
            requiresWeight={requiresWeight}
          />
        ))}
      </View>
      <CustomButton
        onPress={() => {
          Keyboard.dismiss();
          addSet(exercise.id);
        }}
        type="link"
        title="+ Add set"
        style={{ padding: 10, marginTop: 10 }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    marginVertical: 10,
    gap: 5,
  },
  setNumber: {
    marginRight: 'auto',
    fontWeight: 'bold',
  },
  setInfo: {
    width: 60,
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
