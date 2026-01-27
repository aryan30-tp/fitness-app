import * as Crypto from 'expo-crypto';

import { deleteSet, saveSet } from '@/db/sets';
import { ExerciseSet } from '@/types/models';

export const getBestSet = (sets: ExerciseSet[]) => {
  return sets.reduce((bestSet: ExerciseSet | null, set) => {
    return (set?.oneRM || 0) > (bestSet?.oneRM || 0) ? set : bestSet;
  }, null);
};

export const getSetTotalWeight = (set: ExerciseSet) => {
  return (set.weight || 0) * (set.reps || 0);
};

export const createSet = async (
  exerciseId: string,
  initialWeight?: number,
  initialReps?: number,
  requiresWeight: boolean = true
) => {
  try {
    // Validate inputs
    if (initialWeight !== undefined && (initialWeight < 0 || initialWeight > 1000 || !isFinite(initialWeight))) {
      console.warn(`Invalid weight ${initialWeight} kg, using undefined`);
      initialWeight = undefined;
    }
    if (initialReps !== undefined && (initialReps < 0 || initialReps > 1000 || !isFinite(initialReps))) {
      console.warn(`Invalid reps ${initialReps}, using undefined`);
      initialReps = undefined;
    }

    const newSet: ExerciseSet = {
      id: Crypto.randomUUID(),
      exerciseId,
      weight: requiresWeight ? initialWeight : NaN,
      reps: initialReps,
    };

    await saveSet(newSet);

    return newSet;
  } catch (error) {
    console.error('Error creating set:', error);
    throw error;
  }
};

export const updateSet = async (
  set: ExerciseSet,
  updatedFields: Pick<ExerciseSet, 'reps' | 'weight'>
) => {
  try {
    const updatedSet = { ...set };

    if (updatedFields.reps !== undefined) {
      updatedSet.reps = updatedFields.reps;
    }

    if (updatedFields.weight !== undefined) {
      updatedSet.weight = updatedFields.weight;
    }

    if (updatedSet.weight !== undefined && updatedSet.reps !== undefined && updatedSet.reps < 37) {
      // Epley formula: 1RM = weight * (36 / (37 - reps))
      // Only calculate if reps < 37 to avoid division by zero or negative numbers
      updatedSet.oneRM = updatedSet.weight * (36.0 / (37.0 - updatedSet.reps));
    } else if (updatedSet.reps === 1 && updatedSet.weight) {
      // If only 1 rep, assume weight is the 1RM
      updatedSet.oneRM = updatedSet.weight;
    }

    await saveSet(updatedSet);

    return updatedSet;
  } catch (error) {
    console.error('Error updating set:', error);
    throw error;
  }
};

const isSetComplete = (set: ExerciseSet) => {
  return set.reps && set.reps > 0;
};

export const cleanSets = async (sets: ExerciseSet[]) => {
  try {
    const completeSets = sets.filter(isSetComplete);
    const incompleteSets = sets.filter((s) => !isSetComplete(s));

    await Promise.all(incompleteSets.map(({ id }) => deleteSet(id)));

    return completeSets;
  } catch (error) {
    console.error('Error cleaning sets:', error);
    throw error;
  }
};
