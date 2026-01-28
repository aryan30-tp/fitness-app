import * as Crypto from 'expo-crypto';
import dayjs from 'dayjs';

import { getExercises } from '@/db/exercises';
import { getPersonalRecordForExercise, savePersonalRecord } from '@/db/personalRecords';
import {
  getCurrentWorkout,
  getWorkouts,
  saveWorkout,
  deleteWorkout as deleteWorkoutDb,
} from '@/db/workouts';
import {
  addSetsToExercise,
  cleanExercise,
  getExerciseTotalWeight,
} from '@/services/exerciseService';
import {
  ExerciseWithSets,
  Workout,
  WorkoutWithExercises,
} from '@/types/models';

export const getWorkoutTotalWeight = (workout: WorkoutWithExercises) => {
  return workout.exercises.reduce(
    (total, exercise) => total + getExerciseTotalWeight(exercise),
    0
  );
};

export const estimateCalories = (
  workout: WorkoutWithExercises,
  userWeight?: number
) => {
  if (!workout.finishedAt || !workout.createdAt) return 0;
  const minutesDiff = dayjs(workout.finishedAt).diff(
    dayjs(workout.createdAt),
    'minute',
    true
  );
  const minutes = Math.max(0, minutesDiff);
  const weight = userWeight || 70; // fallback if weight not provided
  const MET = 6; // moderate strength training estimate
  const calories = (MET * 3.5 * weight) / 200 * minutes;
  return Math.round(Math.max(0, calories));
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

    // Check and save Personal Records
    await checkAndSavePersonalRecords(finishedWorkout);

    return finishedWorkout;
  } catch (error) {
    console.error('Error finishing workout:', error);
    throw error;
  }
};

const checkAndSavePersonalRecords = async (workout: WorkoutWithExercises) => {
  try {
    for (const exercise of workout.exercises) {
      if (exercise.sets.length === 0) continue;

      // Find the best set (highest weight * reps OR just highest weight)
      let bestSet = exercise.sets[0];
      let bestScore = (bestSet.weight || 0) * (bestSet.reps || 0);

      for (const set of exercise.sets) {
        const score = (set.weight || 0) * (set.reps || 0);
        if (score > bestScore) {
          bestScore = score;
          bestSet = set;
        }
      }

      // Get existing PR for this exercise
      const existingPR = await getPersonalRecordForExercise(exercise.name);

      // Check if this is a new PR
      const isNewPR = !existingPR || 
        (bestSet.weight && bestSet.weight > (existingPR.max_weight || 0));

      if (isNewPR && bestSet.weight && bestSet.reps) {
        await savePersonalRecord(
          Crypto.randomUUID(),
          exercise.name,
          bestSet.weight,
          bestSet.reps,
          new Date().toISOString()
        );
      }
    }
  } catch (error) {
    console.error('Error checking personal records:', error);
    // Don't throw - PRs are nice-to-have, don't fail workout save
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

    // Use Promise.allSettled to handle partial failures gracefully
    const results = await Promise.allSettled(workouts.map(addExercisesToWorkout));
    
    return results
      .filter((result) => result.status === 'fulfilled')
      .map((result) => (result as PromiseFulfilledResult<WorkoutWithExercises>).value);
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
