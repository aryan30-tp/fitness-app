import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export const dbName = 'workoutTracker.db';

const createWorkoutsTableQuery = `
  CREATE TABLE IF NOT EXISTS workouts (
    id TEXT PRIMARY KEY, 
    created_at TEXT, 
    finished_at TEXT
  );`;

const createExercisesTableQuery = `
  CREATE TABLE IF NOT EXISTS exercises (
    id TEXT PRIMARY KEY, 
    workout_id TEXT, 
    name TEXT, 
    FOREIGN KEY (workout_id) REFERENCES workouts (id)
  );`;

export const createSetsTableQuery = `
  CREATE TABLE IF NOT EXISTS sets (
    id TEXT PRIMARY KEY, 
    exercise_id TEXT, 
    reps INTEGER, 
    weight REAL,
    one_rm REAL,
    FOREIGN KEY (exercise_id) REFERENCES exercises (id)
  );`;

const createUserProfileTableQuery = `
  CREATE TABLE IF NOT EXISTS user_profile (
    id TEXT PRIMARY KEY DEFAULT 'user',
    height REAL,
    weight REAL,
    goal TEXT
  );`;

export const getDB = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) {
    return db;
  }

  // If a connection is already being established, wait for it
  if (dbPromise) {
    return await dbPromise;
  }

  dbPromise = (async () => {
    try {
      const newDb = await SQLite.openDatabaseAsync(dbName);

      // setup tables
      await newDb.withTransactionAsync(async () => {
        await newDb.execAsync(createWorkoutsTableQuery);
        await newDb.execAsync(createExercisesTableQuery);
        await newDb.execAsync(createSetsTableQuery);
        await newDb.execAsync(createUserProfileTableQuery);
      });

      db = newDb;
      return newDb;
    } catch (e) {
      console.error('Database initialization error:', e);
      dbPromise = null; // Reset promise so we can retry
      throw e;
    }
  })();

  return await dbPromise;
};
