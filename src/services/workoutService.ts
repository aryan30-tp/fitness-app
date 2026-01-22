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
  const newWorkout: WorkoutWithExercises = {
    id: Crypto.randomUUID(),
    createdAt: new Date(),
    finishedAt: null,
    exercises: [],
  };

  // save to database
  await saveWorkout(newWorkout);

  return newWorkout;
};

export const finishWorkout = async (workout: WorkoutWithExercises) => {
  const cleanedWorkout = await cleanWorkout(workout);

  const finishedWorkout: WorkoutWithExercises = {
    ...cleanedWorkout,
    finishedAt: new Date(),
  };

  await saveWorkout(finishedWorkout);

  return finishedWorkout;
};

export const cleanWorkout = async (workout: WorkoutWithExercises) => {
  const cleanedExercises = await Promise.all(
    workout.exercises.map((ex) => cleanExercise(ex))
  );

  return {
    ...workout,
    exercises: cleanedExercises,
  };
};

const addExercisesToWorkout = async (
  workout: Workout
): Promise<WorkoutWithExercises> => {
  const exercises = await getExercises(workout.id);
  const exercisesWithSets = await Promise.all(exercises.map(addSetsToExercise));

  return {
    ...workout,
    exercises: exercisesWithSets,
  };
};

export const getCurrentWorkoutWithExercises =
  async (): Promise<WorkoutWithExercises | null> => {
    const workout = await getCurrentWorkout();
    if (workout) {
      return await addExercisesToWorkout(workout);
    }
    return null;
  };

export const getWorkoutsWithExercises = async (): Promise<
  WorkoutWithExercises[]
> => {
  const workouts = await getWorkouts();

  return await Promise.all(workouts.map(addExercisesToWorkout));
};

export const deleteWorkout = async (workoutId: string) => {
  await deleteWorkoutDb(workoutId);
};
