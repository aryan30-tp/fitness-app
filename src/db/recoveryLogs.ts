import { getDB } from '.';

export interface RecoveryLog {
  id: string;
  log_date: string;
  sleep_hours: number | null;
  energy_level: number | null;
  soreness_level: number | null;
  created_at: string;
}

export const saveRecoveryLog = async (
  id: string,
  logDate: string,
  sleepHours: number | null,
  energyLevel: number | null,
  sorenessLevel: number | null
): Promise<void> => {
  const db = await getDB();
  const createdAt = new Date().toISOString();
  
  await db.runAsync(
    'INSERT INTO recovery_logs(id, log_date, sleep_hours, energy_level, soreness_level, created_at) VALUES(?, ?, ?, ?, ?, ?)',
    id,
    logDate,
    sleepHours,
    energyLevel,
    sorenessLevel,
    createdAt
  );
};

export const updateRecoveryLog = async (
  logDate: string,
  sleepHours: number | null,
  energyLevel: number | null,
  sorenessLevel: number | null
): Promise<void> => {
  const db = await getDB();
  
  await db.runAsync(
    'UPDATE recovery_logs SET sleep_hours = ?, energy_level = ?, soreness_level = ? WHERE log_date = ?',
    sleepHours,
    energyLevel,
    sorenessLevel,
    logDate
  );
};

export const getRecoveryLogForDate = async (logDate: string): Promise<RecoveryLog | null> => {
  const db = await getDB();
  const log = await db.getFirstAsync<RecoveryLog>(
    'SELECT * FROM recovery_logs WHERE log_date = ?',
    logDate
  );
  return log || null;
};

export const getRecoveryLogsForDateRange = async (
  startDate: string,
  endDate: string
): Promise<RecoveryLog[]> => {
  const db = await getDB();
  const logs = await db.getAllAsync<RecoveryLog>(
    'SELECT * FROM recovery_logs WHERE log_date BETWEEN ? AND ? ORDER BY log_date DESC',
    startDate,
    endDate
  );
  return logs || [];
};

export const getAllRecoveryLogs = async (): Promise<RecoveryLog[]> => {
  const db = await getDB();
  const logs = await db.getAllAsync<RecoveryLog>(
    'SELECT * FROM recovery_logs ORDER BY log_date DESC'
  );
  return logs || [];
};

export const deleteRecoveryLog = async (logDate: string): Promise<void> => {
  const db = await getDB();
  await db.runAsync('DELETE FROM recovery_logs WHERE log_date = ?', logDate);
};

export const getLatestRecoveryLog = async (): Promise<RecoveryLog | null> => {
  const db = await getDB();
  const log = await db.getFirstAsync<RecoveryLog>(
    'SELECT * FROM recovery_logs ORDER BY log_date DESC LIMIT 1'
  );
  return log || null;
};
