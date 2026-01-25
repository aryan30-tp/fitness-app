import { View, Text } from '@/components/general/Themed';
import WorkoutExerciseItem from '@/components/logger/WorkoutExerciseItem';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet } from 'react-native';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import Animated, { FadeIn, SlideInUp, SlideInDown } from 'react-native-reanimated';

import { useHeaderHeight } from '@react-navigation/elements';
import { Redirect, Stack, router } from 'expo-router';
import CustomButton from '@/components/general/CustomButton';
import WorkoutHeader from '@/components/logger/WorkoutHeader';
import SelectExerciseModal from '@/components/logger/SelectExerciseModal';
import ValidationAlert from '@/components/logger/ValidationAlert';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { useWorkouts } from '@/store';

export default function CurrentWorkoutScreen() {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];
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

  if (!currentWorkout) {
    return <Redirect href={'/'} />;
  }

  const handleFinish = async () => {
    await finishWorkout();
    const workoutIsFinished = useWorkouts.getState().currentWorkout === null;
    if (workoutIsFinished) {
      router.back();
    }
  };

  const handleDelete = async () => {
    if (currentWorkout) {
      await deleteWorkout(currentWorkout.id);
      router.back();
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Swipeable
              renderRightActions={() => (
                <Pressable
                  onPress={handleDelete}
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
          ),
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, backgroundColor: theme.background }}
        keyboardVerticalOffset={headerHeight}
      >
        <FlatList
          data={currentWorkout.exercises}
          contentContainerStyle={{ gap: 10, padding: 10 }}
          renderItem={({ item, index }) => (
            <Animated.View entering={SlideInUp.delay(100 * index).duration(600)}>
              <WorkoutExerciseItem exercise={item} />
            </Animated.View>
          )}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={<Animated.View entering={FadeIn.duration(600)}><WorkoutHeader /></Animated.View>}
          ListFooterComponent={
            <Animated.View entering={SlideInUp.delay(200).duration(600)}>
              <SelectExerciseModal
                onSelectExercise={async (name) => await addExercise(name)}
              />
            </Animated.View>
          }
          scrollEnabled={true}
        />
      </KeyboardAvoidingView>

      <ValidationAlert
        visible={showValidationAlert}
        title="Incomplete Workout"
        errors={validationError || []}
        onDismiss={dismissValidationError}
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