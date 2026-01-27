import { getDB } from '.';

export interface WorkoutTemplate {
  id: string;
  name: string;
  exercises_json: string;
  created_at: string;
}

export interface TemplateExercise {
  name: string;
  targetSets: number;
}

export const saveWorkoutTemplate = async (
  id: string,
  name: string,
  exercises: TemplateExercise[]
): Promise<void> => {
  const db = await getDB();
  const exercisesJson = JSON.stringify(exercises);
  const createdAt = new Date().toISOString();
  
  await db.runAsync(
    'INSERT INTO workout_templates(id, name, exercises_json, created_at) VALUES(?, ?, ?, ?)',
    id,
    name,
    exercisesJson,
    createdAt
  );
};

export const getAllWorkoutTemplates = async (): Promise<WorkoutTemplate[]> => {
  const db = await getDB();
  const templates = await db.getAllAsync<WorkoutTemplate>(
    'SELECT * FROM workout_templates ORDER BY created_at DESC'
  );
  return templates || [];
};

export const getWorkoutTemplate = async (id: string): Promise<WorkoutTemplate | null> => {
  const db = await getDB();
  const template = await db.getFirstAsync<WorkoutTemplate>(
    'SELECT * FROM workout_templates WHERE id = ?',
    id
  );
  return template || null;
};

export const deleteWorkoutTemplate = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.runAsync('DELETE FROM workout_templates WHERE id = ?', id);
};

export const updateWorkoutTemplate = async (
  id: string,
  name: string,
  exercises: TemplateExercise[]
): Promise<void> => {
  const db = await getDB();
  const exercisesJson = JSON.stringify(exercises);
  
  await db.runAsync(
    'UPDATE workout_templates SET name = ?, exercises_json = ? WHERE id = ?',
    name,
    exercisesJson,
    id
  );
};

export const parseTemplateExercises = (jsonString: string): TemplateExercise[] => {
  try {
    return JSON.parse(jsonString);
  } catch {
    return [];
  }
};
