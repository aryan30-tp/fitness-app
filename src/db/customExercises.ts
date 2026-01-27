import { getDB } from '.';

export interface CustomExercise {
  id: string;
  name: string;
  muscle: string;
  requiresWeight: number; // 0 or 1 (SQLite boolean)
  usesTime: number; // 0 or 1 (SQLite boolean)
}

export const saveCustomExercise = async (
  id: string,
  name: string,
  muscle: string,
  requiresWeight: boolean,
  usesTime: boolean
) => {
  const db = await getDB();
  await db.runAsync(
    'INSERT INTO custom_exercises(id, name, muscle, requiresWeight, usesTime) VALUES(?, ?, ?, ?, ?)',
    id,
    name,
    muscle,
    requiresWeight ? 1 : 0,
    usesTime ? 1 : 0
  );
};

export const getAllCustomExercises = async (): Promise<CustomExercise[]> => {
  const db = await getDB();
  const exercises = await db.getAllAsync<CustomExercise>(
    'SELECT * FROM custom_exercises ORDER BY name ASC'
  );
  return exercises;
};

export const deleteCustomExercise = async (id: string) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM custom_exercises WHERE id=?', id);
};
