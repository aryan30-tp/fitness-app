import { View, Text, TextInput } from '@/components/general/Themed';
import { ExerciseSet } from '@/types/models';
import { useState, useCallback, memo } from 'react';
import { StyleSheet } from 'react-native';
// TODO: In newer version of GH, import the Reanimated version
// import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import CustomButton from '../general/CustomButton';
import { useWorkouts } from '@/store';

type SetItemProps = {
  index: number;
  set: ExerciseSet;
  usesTime?: boolean;
  requiresWeight?: boolean;
};

function SetItemComponent({ index, set, usesTime = false, requiresWeight = true }: SetItemProps) {
  const [weight, setWeight] = useState(
    set.weight && !isNaN(set.weight) ? set.weight.toString() : ''
  );
  const [reps, setReps] = useState(set.reps?.toString() || '');

  const updateSet = useWorkouts((state) => state.updateSet);
  const deleteSet = useWorkouts((state) => state.deleteSet);

  const handleWeightChange = useCallback(async (newWeight: string) => {
    setWeight(newWeight);
    if (newWeight.trim()) {
      await updateSet(set.id, { weight: parseFloat(newWeight) });
    }
  }, [set.id, updateSet]);

  const handleRepsChange = useCallback(async (newReps: string) => {
    setReps(newReps);
    if (newReps.trim()) {
      await updateSet(set.id, { reps: parseInt(newReps) });
    }
  }, [set.id, updateSet]);

  const handleDelete = useCallback(() => {
    deleteSet(set.id);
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
            value={weight}
            onChangeText={handleWeightChange}
            style={styles.input}
            keyboardType="numeric"
          />
        )}

        <TextInput
          placeholder={usesTime ? '30' : '8'}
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
