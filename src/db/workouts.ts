import { DbWorkout } from '../types/db';
import { Workout } from '../types/models';

import { getDB } from './index';

export const saveWorkout = async (workout: Workout) => {
  try {
    // save it in database
    const db = await getDB();

    await db.runAsync(
      'INSERT OR REPLACE INTO workouts(id, created_at, finished_at) VALUES(?, ?, ?)',
      workout.id,
      workout.createdAt.toISOString(),
      workout.finishedAt?.toISOString() || null
    );
  } catch (error) {
    console.error('Error saving workout:', error);
    throw error;
  }
};

const parseWorkout = (workout: DbWorkout): Workout => {
  return {
    id: workout.id,
    createdAt: new Date(workout.created_at),
    finishedAt: workout.finished_at ? new Date(workout.finished_at) : null,
  };
};

export const getCurrentWorkout = async (): Promise<Workout | null> => {
  try {
    const db = await getDB();

    const workout = await db.getFirstAsync<DbWorkout>(`
      SELECT * FROM workouts
      WHERE finished_at IS NULL
      ORDER BY created_at DESC
      LIMIT 1
    `);
    if (!workout) {
      return null;
    }
    return parseWorkout(workout);
  } catch (error) {
    console.error('Error getting current workout:', error);
    throw error;
  }
};

export const getWorkouts = async (): Promise<Workout[]> => {
  try {
    const db = await getDB();

    const workout = await db.getAllAsync<DbWorkout>(`
      SELECT * FROM workouts
      WHERE finished_at IS NOT NULL
      ORDER BY created_at DESC
      `);

    return workout.map(parseWorkout);
  } catch (error) {
    console.error('Error getting workouts:', error);
    throw error;
  }
};
export const deleteWorkout = async (workoutId: string) => {
  // Validate workoutId is UUID format
  if (!workoutId || typeof workoutId !== 'string' || workoutId.length !== 36) {
    console.error('Invalid workout ID format:', workoutId);
    throw new Error('Invalid workout ID');
  }

  try {
    const db = await getDB();

    // Delete all sets for this workout's exercises
    await db.runAsync(`
      DELETE FROM sets
      WHERE exercise_id IN (
        SELECT id FROM exercises WHERE workout_id = ?
      )
    `, workoutId);

    // Delete all exercises for this workout
    await db.runAsync(
      'DELETE FROM exercises WHERE workout_id = ?',
      workoutId
    );

    // Delete the workout
    await db.runAsync(
      'DELETE FROM workouts WHERE id = ?',
      workoutId
    );
  } catch (error) {
    console.error('Error deleting workout:', error);
    throw error;
  }
};