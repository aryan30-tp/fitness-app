import { getDB } from './index';

// Simple UUID-like ID generator
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export type WeightHistoryEntry = {
  id: string;
  weight: number;
  height: number;
  bmi: number;
  timestamp: number;
  createdAt: Date;
};

export const saveWeightHistoryEntry = async (
  weight: number,
  height: number
): Promise<void> => {
  const db = await getDB();
  const id = generateId();
  const timestamp = Date.now();
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  const createdAt = new Date().toISOString();

  await db.runAsync(
    'INSERT INTO weight_history (id, weight, height, bmi, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [id, weight, height, bmi, timestamp, createdAt]
  );
};

export const getWeightHistory = async (): Promise<WeightHistoryEntry[]> => {
  const db = await getDB();
  const rows = await db.getAllAsync<{
    id: string;
    weight: number;
    height: number;
    bmi: number;
    timestamp: number;
    created_at: string;
  }>('SELECT * FROM weight_history ORDER BY timestamp ASC');

  return rows.map((row) => ({
    id: row.id,
    weight: row.weight,
    height: row.height,
    bmi: row.bmi,
    timestamp: row.timestamp,
    createdAt: new Date(row.created_at),
  }));
};

export const deleteWeightHistory = async (): Promise<void> => {
  const db = await getDB();
  await db.runAsync('DELETE FROM weight_history');
};
