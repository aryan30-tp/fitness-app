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

const createChatSessionsTableQuery = `
  CREATE TABLE IF NOT EXISTS chat_sessions (
    id TEXT PRIMARY KEY,
    title TEXT,
    created_at TEXT
  );`;

const createChatMessagesTableQuery = `
  CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    chat_session_id TEXT,
    type TEXT, -- 'user' or 'bot'
    text TEXT,
    timestamp TEXT,
    FOREIGN KEY (chat_session_id) REFERENCES chat_sessions (id) ON DELETE CASCADE
  );`;

const createWeightHistoryTableQuery = `
  CREATE TABLE IF NOT EXISTS weight_history (
    id TEXT PRIMARY KEY,
    weight REAL,
    height REAL,
    bmi REAL,
    timestamp INTEGER,
    created_at TEXT
  );`;

const createCustomExercisesTableQuery = `
  CREATE TABLE IF NOT EXISTS custom_exercises (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    muscle TEXT NOT NULL,
    requiresWeight INTEGER DEFAULT 1,
    usesTime INTEGER DEFAULT 0
  );`;

const createCustomMuscleGroupsTableQuery = `
  CREATE TABLE IF NOT EXISTS custom_muscle_groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
  );`;

const createPersonalRecordsTableQuery = `
  CREATE TABLE IF NOT EXISTS personal_records (
    id TEXT PRIMARY KEY,
    exercise_name TEXT NOT NULL,
    max_weight REAL,
    max_reps INTEGER,
    recorded_date TEXT NOT NULL
  );`;

const createWorkoutTemplatesTableQuery = `
  CREATE TABLE IF NOT EXISTS workout_templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    exercises_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );`;

const createRecoveryLogsTableQuery = `
  CREATE TABLE IF NOT EXISTS recovery_logs (
    id TEXT PRIMARY KEY,
    log_date TEXT NOT NULL UNIQUE,
    sleep_hours REAL,
    energy_level INTEGER,
    soreness_level INTEGER,
    created_at TEXT NOT NULL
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
        await newDb.execAsync(createChatSessionsTableQuery);
        await newDb.execAsync(createChatMessagesTableQuery);
        await newDb.execAsync(createWeightHistoryTableQuery);
        await newDb.execAsync(createCustomExercisesTableQuery);
        await newDb.execAsync(createCustomMuscleGroupsTableQuery);
        await newDb.execAsync(createPersonalRecordsTableQuery);
        await newDb.execAsync(createWorkoutTemplatesTableQuery);
        await newDb.execAsync(createRecoveryLogsTableQuery);

        // --- Database Migrations ---
        // Check if 'bot_response_content' column exists in 'chat_messages'
        const columns = await newDb.getAllAsync<{ name: string }>(
          "PRAGMA table_info(chat_messages);"
        );
        const columnExists = columns.some(col => col.name === 'bot_response_content');

        if (!columnExists) {
          await newDb.execAsync(
            "ALTER TABLE chat_messages ADD COLUMN bot_response_content TEXT;"
          );
        }

        // Check if 'last_weight_height_update' column exists in 'user_profile'
        const profileColumns = await newDb.getAllAsync<{ name: string }>(
          "PRAGMA table_info(user_profile);"
        );
        const lastUpdateExists = profileColumns.some(col => col.name === 'last_weight_height_update');

        if (!lastUpdateExists) {
          await newDb.execAsync(
            "ALTER TABLE user_profile ADD COLUMN last_weight_height_update INTEGER;"
          );
        }

        // Check if 'tutorial_shown' column exists in 'user_profile'
        const tutorialShownExists = profileColumns.some(col => col.name === 'tutorial_shown');
        if (!tutorialShownExists) {
          await newDb.execAsync(
            "ALTER TABLE user_profile ADD COLUMN tutorial_shown INTEGER DEFAULT 0;"
          );
        }

        // Check if 'haptic_feedback_enabled' column exists in 'user_profile'
        const hapticFeedbackExists = profileColumns.some(col => col.name === 'haptic_feedback_enabled');
        if (!hapticFeedbackExists) {
          await newDb.execAsync(
            "ALTER TABLE user_profile ADD COLUMN haptic_feedback_enabled INTEGER DEFAULT 1;"
          );
        }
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
