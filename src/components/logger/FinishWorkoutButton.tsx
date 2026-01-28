import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { Ionicons } from '@expo/vector-icons';

import CustomButton from '@/components/general/CustomButton';
import { Text } from '@/components/general/Themed';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useHapticPress } from '@/hooks/useHapticPress';
import { useWorkouts } from '@/store';
import { SaveTemplateModal } from '@/components/logger/SaveTemplateModal';
import { saveWorkoutTemplate } from '@/db/workoutTemplates';

type FinishWorkoutButtonProps = {
  onFinish: () => Promise<void>;
};

export function FinishWorkoutButton({ onFinish }: FinishWorkoutButtonProps) {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];
  const deleteWorkout = useWorkouts((state) => state.deleteWorkout);
  const currentWorkout = useWorkouts((state) => state.currentWorkout);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);

  const handleDeleteLogic = useCallback(async () => {
    if (currentWorkout) {
      await deleteWorkout(currentWorkout.id);
      router.back();
    }
  }, [currentWorkout, deleteWorkout]);

  const handleDelete = useHapticPress(handleDeleteLogic);

  const handleSaveTemplate = useCallback(async (templateName: string) => {
    if (!currentWorkout) return;
    
    try {
      // Save the template with the current workout's exercises
      await saveWorkoutTemplate(templateName, currentWorkout.exercises);
    } catch (error) {
      console.error('Failed to save template:', error);
      throw error;
    }
  }, [currentWorkout]);

  const handleShowSaveTemplate = useHapticPress(() => setShowSaveTemplateModal(true));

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
    <>
      <SaveTemplateModal
        visible={showSaveTemplateModal}
        onClose={() => setShowSaveTemplateModal(false)}
        onSave={handleSaveTemplate}
      />
      <Swipeable renderRightActions={renderRightActions}>
        <View style={[styles.container, { backgroundColor: theme.background, borderTopColor: theme.tabIconDefault }]}>
          <View style={styles.buttonRow}>
            <CustomButton
              onPress={onFinish}
              title="Finish Workout"
              style={{ flex: 1 }}
            />
            <View style={styles.spacer} />
            <Pressable
              onPress={handleShowSaveTemplate}
              style={[styles.saveButton, { backgroundColor: theme.tint }]}
            >
              <Ionicons name="save" size={20} color="#fff" />
            </Pressable>
          </View>
        </View>
      </Swipeable>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderTopWidth: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  spacer: {
    width: 8,
  },
  saveButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
