export type DbWorkout = {
  id: string;
  created_at: string;
  finished_at: string | null;
};

export type DbExercise = {
  id: string;
  workout_id: string;
  name: string;
};

export type DbExerciseSet = {
  id: string;
  exercise_id: string;
  reps?: number;
  weight?: number;
  one_rm?: number;
};

export type DbChatSession = {
  id: string;
  title: string;
  created_at: string;
};

export type DbChatMessage = {
  id: string;
  chat_session_id: string;
  type: string; // 'user' or 'bot'
  text: string;
  timestamp: string;
  bot_response_content?: string; // New field for structured bot responses
};
