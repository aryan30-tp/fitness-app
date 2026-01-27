import { getDB } from '.';

export interface PersonalRecord {
  id: string;
  exercise_name: string;
  max_weight: number | null;
  max_reps: number | null;
  recorded_date: string;
}

export const savePersonalRecord = async (
  id: string,
  exerciseName: string,
  maxWeight: number | null,
  maxReps: number | null,
  recordedDate: string
): Promise<void> => {
  const db = await getDB();
  await db.runAsync(
    'INSERT INTO personal_records(id, exercise_name, max_weight, max_reps, recorded_date) VALUES(?, ?, ?, ?, ?)',
    id,
    exerciseName,
    maxWeight,
    maxReps,
    recordedDate
  );
};

export const getPersonalRecordForExercise = async (
  exerciseName: string
): Promise<PersonalRecord | null> => {
  const db = await getDB();
  const record = await db.getFirstAsync<PersonalRecord>(
    'SELECT * FROM personal_records WHERE exercise_name = ? ORDER BY recorded_date DESC LIMIT 1',
    exerciseName
  );
  return record || null;
};

export const getAllPersonalRecords = async (): Promise<PersonalRecord[]> => {
  const db = await getDB();
  const records = await db.getAllAsync<PersonalRecord>(
    'SELECT * FROM personal_records ORDER BY recorded_date DESC'
  );
  return records || [];
};

export const deletePersonalRecord = async (id: string): Promise<void> => {
  const db = await getDB();
  await db.runAsync('DELETE FROM personal_records WHERE id = ?', id);
};

export const updatePersonalRecord = async (
  id: string,
  maxWeight: number | null,
  maxReps: number | null
): Promise<void> => {
  const db = await getDB();
  await db.runAsync(
    'UPDATE personal_records SET max_weight = ?, max_reps = ? WHERE id = ?',
    maxWeight,
    maxReps,
    id
  );
};
