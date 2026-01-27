import { useState, useCallback, memo, useRef, useEffect } from 'react';
import { StyleSheet } from 'react-native';
// TODO: In newer version of GH, import the Reanimated version
// import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import { View, Text, TextInput } from '@/components/general/Themed';
import { useWorkouts } from '@/store';
import { ExerciseSet } from '@/types/models';

import CustomButton from '../general/CustomButton';

type SetItemProps = {
  index: number;
  set: ExerciseSet;
  usesTime?: boolean;
  requiresWeight?: boolean;
};

function SetItemComponent({ index, set, usesTime = false, requiresWeight = true }: SetItemProps) {
  const [weight, setWeight] = useState(
    (set.weight !== undefined && set.weight !== null && !isNaN(set.weight)) ? set.weight.toString() : ''
  );
  const [reps, setReps] = useState(
    (set.reps !== undefined && set.reps !== null) ? set.reps.toString() : ''
  );

  const updateExerciseSet = useWorkouts((state) => state.updateExerciseSet);
  const deleteSet = useWorkouts((state) => state.deleteSet);

  const weightTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const repsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (weightTimeoutRef.current) clearTimeout(weightTimeoutRef.current);
      if (repsTimeoutRef.current) clearTimeout(repsTimeoutRef.current);
    };
  }, []);

  const handleWeightChange = useCallback(async (newWeight: string) => {
    setWeight(newWeight);
    
    // Clear previous timeout
    if (weightTimeoutRef.current) {
      clearTimeout(weightTimeoutRef.current);
    }
    
    // Auto-save after 800ms of no typing
    if (newWeight.trim()) {
      weightTimeoutRef.current = setTimeout(async () => {
        const parsedWeight = parseFloat(newWeight);
        if (!isNaN(parsedWeight)) {
          await updateExerciseSet(set.id, { weight: parsedWeight });
        }
      }, 800);
    }
  }, [set.id, updateExerciseSet]);

  const handleRepsChange = useCallback(async (newReps: string) => {
    setReps(newReps);
    
    // Clear previous timeout
    if (repsTimeoutRef.current) {
      clearTimeout(repsTimeoutRef.current);
    }
    
    // Auto-save after 800ms of no typing
    if (newReps.trim()) {
      repsTimeoutRef.current = setTimeout(async () => {
        const parsedReps = parseInt(newReps);
        if (!isNaN(parsedReps)) {
          await updateExerciseSet(set.id, { reps: parsedReps });
        }
      }, 800);
    }
  }, [set.id, updateExerciseSet]);

  const handleDelete = useCallback(async () => {
    await deleteSet(set.id);
  }, [set.id, deleteSet]);

  const renderRightActions = useCallback(() => (
    <CustomButton
      onPress={handleDelete}
      title="Delete"
      type="link"
      style={{ width: 'auto', padding: 5 }}
      color="crimson"
    />
  ), [handleDelete]);

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <View style={styles.container}>
        <Text style={styles.setNumber}>{index + 1}</Text>

        {requiresWeight && (
          <TextInput
            placeholder="50"
            placeholderTextColor="#999"
            value={weight}
            onChangeText={handleWeightChange}
            style={styles.input}
            keyboardType="numeric"
          />
        )}

        <TextInput
          placeholder={usesTime ? '30' : '8'}
          placeholderTextColor="#999"
          value={reps}
          onChangeText={handleRepsChange}
          style={styles.input}
          keyboardType="numeric"
        />
      </View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  setNumber: {
    marginRight: 'auto',
    fontWeight: 'bold',
    fontSize: 16,
  },
  input: {
    width: 60,
    padding: 5,
    paddingVertical: 7,
    fontSize: 16,
    textAlign: 'center',
  },
});

export default memo(SetItemComponent);
