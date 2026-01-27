import { getDB } from '.';

export interface CustomMuscleGroup {
  id: string;
  name: string;
}

export const saveCustomMuscleGroup = async (id: string, name: string) => {
  const db = await getDB();
  await db.runAsync(
    'INSERT INTO custom_muscle_groups(id, name) VALUES(?, ?)',
    id,
    name.trim()
  );
};

export const getAllCustomMuscleGroups = async (): Promise<CustomMuscleGroup[]> => {
  const db = await getDB();
  const groups = await db.getAllAsync<CustomMuscleGroup>(
    'SELECT * FROM custom_muscle_groups ORDER BY name ASC'
  );
  return groups;
};

export const deleteAllCustomMuscleGroups = async (): Promise<void> => {
  const db = await getDB();
  await db.runAsync('DELETE FROM custom_muscle_groups');
};
