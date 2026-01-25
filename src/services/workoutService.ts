import {
  ExerciseWithSets,
  Workout,
  WorkoutWithExercises,
} from '@/types/models';
import {
  addSetsToExercise,
  cleanExercise,
  getExerciseTotalWeight,
} from '@/services/exerciseService';
import * as Crypto from 'expo-crypto';
import {
  getCurrentWorkout,
  getWorkouts,
  saveWorkout,
  deleteWorkout as deleteWorkoutDb,
} from '@/db/workouts';
import { getExercises } from '@/db/exercises';

export const getWorkoutTotalWeight = (workout: WorkoutWithExercises) => {
  return workout.exercises.reduce(
    (total, exercise) => total + getExerciseTotalWeight(exercise),
    0
  );
};

export const newWorkout = async () => {
  try {
    const newWorkout: WorkoutWithExercises = {
      id: Crypto.randomUUID(),
      createdAt: new Date(),
      finishedAt: null,
      exercises: [],
    };

    // save to database
    await saveWorkout(newWorkout);

    return newWorkout;
  } catch (error) {
    console.error('Error creating new workout:', error);
    throw error;
  }
};

export const finishWorkout = async (workout: WorkoutWithExercises) => {
  try {
    const cleanedWorkout = await cleanWorkout(workout);

    const finishedWorkout: WorkoutWithExercises = {
      ...cleanedWorkout,
      finishedAt: new Date(),
    };

    await saveWorkout(finishedWorkout);

    return finishedWorkout;
  } catch (error) {
    console.error('Error finishing workout:', error);
    throw error;
  }
};

export const cleanWorkout = async (workout: WorkoutWithExercises) => {
  try {
    const cleanedExercises = await Promise.all(
      workout.exercises.map((ex) => cleanExercise(ex))
    );

    return {
      ...workout,
      exercises: cleanedExercises,
    };
  } catch (error) {
    console.error('Error cleaning workout:', error);
    throw error;
  }
};

const addExercisesToWorkout = async (
  workout: Workout
): Promise<WorkoutWithExercises> => {
  try {
    const exercises = await getExercises(workout.id);
    const exercisesWithSets = await Promise.all(
      exercises.map(addSetsToExercise)
    );

    return {
      ...workout,
      exercises: exercisesWithSets,
    };
  } catch (error) {
    console.error('Error adding exercises to workout:', error);
    throw error;
  }
};

export const getCurrentWorkoutWithExercises =
  async (): Promise<WorkoutWithExercises | null> => {
    try {
      const workout = await getCurrentWorkout();
      if (workout) {
        return await addExercisesToWorkout(workout);
      }
      return null;
    } catch (error) {
      console.error('Error getting current workout with exercises:', error);
      throw error;
    }
  };

export const getWorkoutsWithExercises = async (): Promise<
  WorkoutWithExercises[]
> => {
  try {
    const workouts = await getWorkouts();

    return await Promise.all(workouts.map(addExercisesToWorkout));
  } catch (error) {
    console.error('Error getting workouts with exercises:', error);
    throw error;
  }
};

export const deleteWorkout = async (workoutId: string) => {
  try {
    await deleteWorkoutDb(workoutId);
  } catch (error) {
    console.error('Error deleting workout:', error);
    throw error;
  }
};
