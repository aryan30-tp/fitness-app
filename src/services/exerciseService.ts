import { Exercise, ExerciseWithSets } from '@/types/models';
import { cleanSets, createSet, getSetTotalWeight } from '@/services/setService';
import * as Crypto from 'expo-crypto';
import exercises from '@/data/exercises';
import { deleteExercise, saveExercise } from '@/db/exercises';
import { getSets } from '@/db/sets';

export const getExerciseTotalWeight = (exercise: ExerciseWithSets) => {
  return exercise.sets.reduce(
    (totalSetWeight, set) => totalSetWeight + getSetTotalWeight(set),
    0
  );
};

export const createExercise = async (name: string, workoutId: string) => {
  const newExercise: ExerciseWithSets = {
    id: Crypto.randomUUID(),
    name,
    workoutId,
    sets: [],
  };

  // save to db
  await saveExercise(newExercise);

  // add one empty set
  newExercise.sets.push(await createSet(newExercise.id));

  return newExercise;
};

export const cleanExercise = async (exercise: ExerciseWithSets) => {
  const cleanedSets = await cleanSets(exercise.sets);

  // Keep the exercise even if it has no completed sets
  // This preserves the record that the exercise was attempted
  return {
    ...exercise,
    sets: cleanedSets,
  };
};

export const addSetsToExercise = async (
  exercise: Exercise
): Promise<ExerciseWithSets> => {
  const sets = await getSets(exercise.id);

  return {
    ...exercise,
    sets,
  };
};
