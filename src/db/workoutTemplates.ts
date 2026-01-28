import { getDB } from '.';
import * as Crypto from 'expo-crypto';
import { ExerciseWithSets } from '@/types/models';

export interface WorkoutTemplate {
  id: string;
  name: string;
  exercisesJson: ExerciseWithSets[];
  createdAt: string;
}

interface DbWorkoutTemplate {
  id: string;
  name: string;
  exercises_json: string;
  created_at: string;
}

export const saveWorkoutTemplate = async (
  name: string,
  exercises: ExerciseWithSets[]
): Promise<WorkoutTemplate> => {
  try {
    const db = await getDB();
    const id = Crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const exercisesJson = JSON.stringify(exercises);

    await db.runAsync(
      'INSERT INTO workout_templates(id, name, exercises_json, created_at) VALUES(?, ?, ?, ?)',
      id,
      name,
      exercisesJson,
      createdAt
    );

    return {
      id,
      name,
      exercisesJson: exercises,
      createdAt,
    };
  } catch (error) {
    console.error('Error saving workout template:', error);
    throw error;
  }
};

export const getAllWorkoutTemplates = async (): Promise<WorkoutTemplate[]> => {
  try {
    const db = await getDB();
    const templates = await db.getAllAsync<DbWorkoutTemplate>(
      'SELECT * FROM workout_templates ORDER BY created_at DESC'
    );

    return templates.map(t => ({
      id: t.id,
      name: t.name,
      exercisesJson: JSON.parse(t.exercises_json) as ExerciseWithSets[],
      createdAt: t.created_at,
    }));
  } catch (error) {
    console.error('Error getting workout templates:', error);
    throw error;
  }
};

export const getWorkoutTemplate = async (id: string): Promise<WorkoutTemplate | null> => {
  try {
    const db = await getDB();
    const template = await db.getFirstAsync<DbWorkoutTemplate>(
      'SELECT * FROM workout_templates WHERE id = ?',
      id
    );

    if (!template) return null;

    return {
      id: template.id,
      name: template.name,
      exercisesJson: JSON.parse(template.exercises_json) as ExerciseWithSets[],
      createdAt: template.created_at,
    };
  } catch (error) {
    console.error('Error getting workout template:', error);
    throw error;
  }
};

export const deleteWorkoutTemplate = async (id: string): Promise<void> => {
  try {
    const db = await getDB();
    await db.runAsync('DELETE FROM workout_templates WHERE id = ?', id);
  } catch (error) {
    console.error('Error deleting workout template:', error);
    throw error;
  }
};

export const parseTemplateExercises = (jsonString: string): TemplateExercise[] => {
  try {
    return JSON.parse(jsonString);
  } catch {
    return [];
  }
};
