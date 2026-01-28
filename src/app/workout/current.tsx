import { useHeaderHeight } from '@react-navigation/elements';
import { Redirect, Stack, router } from 'expo-router';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import Animated, { FadeIn, SlideInUp, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { useRef } from 'react';

import CustomButton from '@/components/general/CustomButton';
import { View, Text } from '@/components/general/Themed';
import SelectExerciseModal from '@/components/logger/SelectExerciseModal';
import ValidationAlert from '@/components/logger/ValidationAlert';
import { SaveTemplateModal } from '@/components/logger/SaveTemplateModal';
import WorkoutExerciseItem from '@/components/logger/WorkoutExerciseItem';
import WorkoutHeader from '@/components/logger/WorkoutHeader';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useHapticPress } from '@/hooks/useHapticPress';
import { useWorkouts } from '@/store';
import { saveWorkoutTemplate } from '@/db/workoutTemplates';


export default function CurrentWorkoutScreen() {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];
  const insets = useSafeAreaInsets();
  const currentWorkout = useWorkouts((state) => state.currentWorkout);
  const finishWorkout = useWorkouts((state) => state.finishWorkout);
  const addExercise = useWorkouts((state) => state.addExercise);
  const validationError = useWorkouts((state) => state.validationError);
  const showValidationAlert = useWorkouts((state) => state.showValidationAlert);
  const dismissValidationError = useWorkouts(
    (state) => state.dismissValidationError
  );
  const deleteWorkout = useWorkouts((state) => state.deleteWorkout);

  const headerHeight = useHeaderHeight();
  const flatListRef = useRef<FlatList>(null);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = React.useState(false);

  if (!currentWorkout) {
    return <Redirect href={'/'} />;
  }

  const handleFinish = async () => {
    // Don't attempt to finish if validation errors already exist
    if (showValidationAlert) {
      console.warn('Cannot finish workout: validation errors exist');
      return;
    }
    
    try {
      await finishWorkout();
      const workoutIsFinished = useWorkouts.getState().currentWorkout === null;
      if (workoutIsFinished) {
        router.back();
      }
    } catch (error) {
      console.error('Failed to finish workout:', error);
      // Validation errors are handled by ValidationAlert, other errors should be logged
    }
  };

  const handleDelete = async () => {
    if (currentWorkout) {
      await deleteWorkout(currentWorkout.id);
      router.back();
    }
  };

  const handleDeleteWithHaptics = useHapticPress(handleDelete);

  const handleSaveTemplate = async (templateName: string) => {
    if (!currentWorkout) return;
    
    try {
      await saveWorkoutTemplate(templateName, currentWorkout.exercises);
      setShowSaveTemplateModal(false);
    } catch (error) {
      console.error('Failed to save template:', error);
      throw error;
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 8, marginRight: 10 }}>
              <CustomButton
                onPress={() => setShowSaveTemplateModal(true)}
                title="Save"
                style={{ padding: 7, paddingHorizontal: 12, width: 'auto' }}
              />
              <Swipeable
              renderRightActions={() => (
                <Pressable
                  onPress={handleDeleteWithHaptics}
                  style={styles.deleteAction}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              )}
            >
              <CustomButton
                onPress={handleFinish}
                title="Finish"
                style={{ padding: 7, paddingHorizontal: 15, width: 'auto' }}
              />
              </Swipeable>
            </View>
          ),
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, backgroundColor: theme.background }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
      >
        <FlatList
          ref={flatListRef}
          data={currentWorkout.exercises}
          contentContainerStyle={{ gap: 10, padding: 10 }}
          renderItem={({ item, index }) => (
            <View>
              <Animated.View entering={SlideInUp.delay(100 * index).duration(600)}>
                <WorkoutExerciseItem exercise={item} />
              </Animated.View>
            </View>
          )}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={<View><Animated.View entering={FadeIn.duration(600)}><WorkoutHeader /></Animated.View></View>}
          ListFooterComponent={(
            <View>
              <Animated.View entering={SlideInUp.delay(200).duration(600)}>
                <SelectExerciseModal
                  onSelectExercise={async (name) => await addExercise(name)}
                />
              </Animated.View>
            </View>
          )}
          scrollEnabled={true}
          keyboardDismissMode="interactive"
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
      </KeyboardAvoidingView>
      
      <ValidationAlert
        visible={showValidationAlert}
        title="Invalid Workout"
        errors={validationError || []}
        onDismiss={dismissValidationError}
      />

      <SaveTemplateModal
        visible={showSaveTemplateModal}
        onClose={() => setShowSaveTemplateModal(false)}
        onSave={handleSaveTemplate}
      />
    </>
  );
}

const styles = StyleSheet.create({
  deleteAction: {
    backgroundColor: 'crimson',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
    height: '100%',
  },
  deleteText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});