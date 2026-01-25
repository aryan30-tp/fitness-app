import { View, Text } from '@/components/general/Themed';
import WorkoutExerciseItem from '@/components/logger/WorkoutExerciseItem';
import { FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

import { useHeaderHeight } from '@react-navigation/elements';
import { Redirect, Stack, router } from 'expo-router';
import CustomButton from '@/components/general/CustomButton';
import WorkoutHeader from '@/components/logger/WorkoutHeader';
import SelectExerciseModal from '@/components/logger/SelectExerciseModal';
import ValidationAlert from '@/components/logger/ValidationAlert';
import { useWorkouts } from '@/store';

export default function CurrentWorkoutScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const currentWorkout = useWorkouts((state) => state.currentWorkout);
  const finishWorkout = useWorkouts((state) => state.finishWorkout);
  const addExercise = useWorkouts((state) => state.addExercise);
  const validationError = useWorkouts((state) => state.validationError);
  const showValidationAlert = useWorkouts((state) => state.showValidationAlert);
  const dismissValidationError = useWorkouts(
    (state) => state.dismissValidationError
  );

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

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <CustomButton
              onPress={handleFinish}
              title="Finish"
              style={{ padding: 7, paddingHorizontal: 15, width: 'auto' }}
            />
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
          renderItem={({ item }) => <WorkoutExerciseItem exercise={item} />}
          ListHeaderComponent={<WorkoutHeader />}
          ListFooterComponent={
            <SelectExerciseModal
              onSelectExercise={async (name) => await addExercise(name)}
            />
          }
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