import { router } from 'expo-router';
import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import CustomButton from '@/components/general/CustomButton';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useWorkouts } from '@/store';

type FinishWorkoutButtonProps = {
  onFinish: () => Promise<void>;
};

export function FinishWorkoutButton({ onFinish }: FinishWorkoutButtonProps) {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];
  const deleteWorkout = useWorkouts((state) => state.deleteWorkout);
  const currentWorkout = useWorkouts((state) => state.currentWorkout);

  const handleDelete = useCallback(async () => {
    if (currentWorkout) {
      await deleteWorkout(currentWorkout.id);
      router.back();
    }
  }, [currentWorkout, deleteWorkout]);

  const renderRightActions = useCallback(() => (
    <CustomButton
      onPress={handleDelete}
      title="Delete Workout"
      type="link"
      style={{ width: 'auto', paddingHorizontal: 20, justifyContent: 'center' }}
      color="crimson"
    />
  ), [handleDelete]);

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <View style={[styles.container, { backgroundColor: theme.background, borderTopColor: theme.tabIconDefault }]}>
        <CustomButton
          onPress={onFinish}
          title="Finish Workout"
          style={{ flex: 1, marginHorizontal: 10 }}
        />
      </View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderTopWidth: 1,
  },
});
