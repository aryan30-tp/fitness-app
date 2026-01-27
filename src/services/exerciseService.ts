import * as Crypto from 'expo-crypto';

import exercises from '@/data/exercises';
import { deleteExercise, saveExercise } from '@/db/exercises';
import { getSets } from '@/db/sets';
import { cleanSets, createSet, getSetTotalWeight } from '@/services/setService';
import { Exercise, ExerciseWithSets } from '@/types/models';

export const getExerciseTotalWeight = (exercise: ExerciseWithSets) => {
  return exercise.sets.reduce(
    (totalSetWeight, set) => totalSetWeight + getSetTotalWeight(set),
    0
  );
};

export const createExercise = async (
  name: string,
  workoutId: string,
  requiresWeight: boolean = true
) => {
  try {
    const newExercise: ExerciseWithSets = {
      id: Crypto.randomUUID(),
      name,
      workoutId,
      sets: [],
    };

    // save to db
    await saveExercise(newExercise);

    // add one empty set with correct weight requirement
    newExercise.sets.push(await createSet(newExercise.id, undefined, undefined, requiresWeight));

    return newExercise;
  } catch (error) {
    console.error('Error creating exercise:', error);
    throw error;
  }
};

export const cleanExercise = async (exercise: ExerciseWithSets) => {
  try {
    const cleanedSets = await cleanSets(exercise.sets);

    // Keep the exercise even if it has no completed sets
    // This preserves the record that the exercise was attempted
    return {
      ...exercise,
      sets: cleanedSets,
    };
  } catch (error) {
    console.error('Error cleaning exercise:', error);
    throw error;
  }
};

export const addSetsToExercise = async (
  exercise: Exercise
): Promise<ExerciseWithSets> => {
  try {
    const sets = await getSets(exercise.id);

    return {
      ...exercise,
      sets,
    };
  } catch (error) {
    console.error('Error adding sets to exercise:', error);
    throw error;
  }
};
