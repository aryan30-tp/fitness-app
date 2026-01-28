export type Workout = {
  id: string;
  createdAt: Date;
  finishedAt: Date | null;
};

export type Exercise = {
  id: string;
  workoutId: string;
  name: string;
};

export type ExerciseSet = {
  id: string;
  exerciseId: string;
  reps?: number;
  weight?: number;
  oneRM?: number;
};

// Additional types for nested structures
export type WorkoutWithExercises = Workout & {
  exercises: ExerciseWithSets[];
};

export type ExerciseWithSets = Exercise & {
  sets: ExerciseSet[];
};

export type UserProfile = {
  id?: string; // Will default to 'user'
  height: number;
  weight: number;
  goal: 'cutting' | 'bulking';
  lastWeightHeightUpdate?: number; // Timestamp of last weight/height update
  hasSeenWalkthrough?: boolean; // Whether user has completed the tutorial
  hapticFeedbackEnabled?: boolean; // Whether haptic feedback is enabled (default: true)
};

export type WorkoutSuggestion = {
  exercises: {
    name: string;
    sets: number;
    reps: string; // "8-12" or "to failure"
    weight?: string; // e.g., "50kg", "bodyweight", "light", "heavy"
  }[];
};

export type BotResponseContent = {
  introMessage: string;
  workoutPlan: {
    name: string;
    sets: number;
    reps: string;
    weight?: string;
  }[];
  explanationAfterTable: string;
  outroMessage: string;
};

export type ChatSession = {
  id: string;
  title: string;
  createdAt: string; // ISO date string
};

export type ChatMessage = {
  id: string;
  chatSessionId: string;
  type: 'user' | 'bot';
  text: string;
  botResponseContent?: BotResponseContent | { response: string }; // New field
  timestamp: string; // ISO date string
};

export type Message = {
  id: string;
  type: 'user' | 'bot';
  text: string;
  botResponseContent?: BotResponseContent | { response: string }; // New field
};
