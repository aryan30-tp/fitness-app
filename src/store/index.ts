import {
  ExerciseSet,
  ExerciseWithSets,
  WorkoutWithExercises,
  ChatSession, // New Import
  ChatMessage, // New Import
  Message, // New Import
  BotResponseContent, // New Import
} from '@/types/models';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import {
  createChatSession, // New Import
  saveChatMessage, // New Import
  getChatMessages, // New Import
  getAllChatSessions, // New Import
  deleteChatSession as deleteChatSessionDB, // New Import, renamed to avoid conflict
  deleteAllChatHistory as deleteAllChatHistoryDB, // New Import, renamed to avoid conflict
} from '@/db/chat'; // New Import
import dayjs from 'dayjs'; // New Import

import {
  finishWorkout as finishWorkoutService,
  getCurrentWorkoutWithExercises,
  getWorkoutsWithExercises,
  newWorkout,
  deleteWorkout as deleteWorkoutService,
} from '@/services/workoutService';
import { createExercise } from '@/services/exerciseService';
import { createSet, updateSet } from '@/services/setService';
import { deleteSet } from '@/db/sets';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Add new imports at the top
import { getUserProfile, saveUserProfile as saveUserProfileDB, deleteUserProfile as deleteUserProfileDB } from '@/db/profile';
import { UserProfile, WorkoutSuggestion } from '@/types/models';
import { saveWeightHistoryEntry } from '@/db/weightHistory';


type State = {
  currentWorkout: WorkoutWithExercises | null;
  workouts: WorkoutWithExercises[];
  validationError: string[] | null;
  showValidationAlert: boolean;
};

type Actions = {
  loadWorkouts: () => Promise<void>;

  startWorkout: () => Promise<void>;
  startWorkoutWithExercises: (workoutSuggestion: WorkoutSuggestion) => Promise<void>; // New action
  finishWorkout: () => Promise<void>;

  addExercise: (name: string) => Promise<void>;

  addSet: (exerciseId: string) => Promise<void>;
  updateSet: (
    setId: string,
    updatedFields: Pick<ExerciseSet, 'reps' | 'weight'>
  ) => Promise<void>;

  deleteSet: (setId: string) => void;
  deleteWorkout: (workoutId: string) => Promise<void>;

  dismissValidationError: () => void;
};

export const useWorkouts = create<State & Actions>()(
  immer((set, get) => ({
    // State
    currentWorkout: null,
    workouts: [],
    validationError: null,
    showValidationAlert: false,

    // Actions
    loadWorkouts: async () => {
      const currentWorkout = await getCurrentWorkoutWithExercises();
      const workouts = await getWorkoutsWithExercises();
      
      set((state) => {
        state.currentWorkout = currentWorkout;
        state.workouts = workouts;
      });
    },

    startWorkout: async () => {
      const workout = await newWorkout();
      
      set((state) => {
        state.currentWorkout = workout;
      });
    },

    startWorkoutWithExercises: async (workoutSuggestion: WorkoutSuggestion) => {
      const workout = await newWorkout(); // Create the main workout
      let exercisesWithSets: ExerciseWithSets[] = [];

      for (const suggestedExercise of workoutSuggestion.exercises) {
        const newExercise = await createExercise(suggestedExercise.name, workout.id);
        let sets: ExerciseSet[] = [];
        for (let i = 0; i < suggestedExercise.sets; i++) {
          // Parse reps from suggestion (handles "8-12" -> 8, "to failure" -> undefined)
          let initialReps: number | undefined;
          const repsMatch = suggestedExercise.reps.match(/\d+/);
          if (repsMatch) {
            initialReps = parseInt(repsMatch[0], 10);
          }

          const newSet = await createSet(
            newExercise.id,
            // Convert weight to number only if it's a valid number string, otherwise undefined
            (suggestedExercise.weight && !isNaN(parseFloat(suggestedExercise.weight)))
              ? parseFloat(suggestedExercise.weight)
              : undefined,
            initialReps // Use parsed reps from suggestion
          );
          sets.push(newSet);
        }
        exercisesWithSets.push({ ...newExercise, sets: sets });
      }

      set((state) => {
        state.currentWorkout = {
          ...workout,
          exercises: exercisesWithSets,
        };
      });
    }, // End of new action

    finishWorkout: async () => {
      const { currentWorkout } = get();
      if (!currentWorkout) {
        return;
      }

      // If no exercises were added, delete the workout
      if (currentWorkout.exercises.length === 0) {
        await deleteWorkoutService(currentWorkout.id);
        set((state) => {
          state.currentWorkout = null;
        });
        return;
      }

      // Import exercises list to check exercise metadata
      const exercisesList = (await import('@/data/exercises')).default;

      // Validate that every set is complete
      const validationErrors: string[] = [];
      currentWorkout.exercises.forEach((exercise) => {
        // if an exercise has no sets, it's also an issue
        if (exercise.sets.length === 0) {
          validationErrors.push(`${exercise.name} - No sets added`);
        }

        // Find exercise metadata to check what fields are required
        const exerciseMetadata = exercisesList.find(
          (ex: any) => ex.name === exercise.name
        ) || {};
        const requiresWeight = (exerciseMetadata as any)?.requiresWeight !== false;

        exercise.sets.forEach((set, index) => {
          // Always check reps/time is filled
          if (!set.reps || set.reps <= 0) {
            validationErrors.push(
              `${exercise.name} - Set ${index + 1} is incomplete`
            );
          }

          // Only check weight if the exercise requires it
          if (requiresWeight && (!set.weight || set.weight <= 0)) {
            validationErrors.push(
              `${exercise.name} - Set ${index + 1} is incomplete`
            );
          }
        });
      });

      if (validationErrors.length > 0) {
        set((state) => {
          state.validationError = validationErrors;
          state.showValidationAlert = true;
        });
        return;
      }

      await finishWorkoutService(currentWorkout);
      const workouts = await getWorkoutsWithExercises();

      set((state) => {
        state.currentWorkout = null;
        state.workouts = workouts;
      });
    },

    addExercise: async (name: string) => {
      const { currentWorkout } = get();
      if (!currentWorkout) {
        return;
      }

      const newExercise = await createExercise(name, currentWorkout.id);

      set((state) => {
        state.currentWorkout?.exercises.push(newExercise);
      });
    },

    addSet: async (exerciseId) => {
      const { currentWorkout } = get();
      const exercise = currentWorkout?.exercises.find(
        (e) => e.id === exerciseId
      );

      // Find exercise metadata to determine if weight is required
      const exercisesList = (await import('@/data/exercises')).default;
      const exerciseMetadata = exercisesList.find(ex => ex.name === exercise?.name) || {};
      const requiresWeight = (exerciseMetadata as any)?.requiresWeight !== false;

      const newSet = await createSet(exerciseId, undefined, undefined, requiresWeight);

      set((state) => {
        const exercise = state.currentWorkout?.exercises.find(
          (e) => e.id === exerciseId
        );

        exercise?.sets?.push(newSet);
      });
    },

    updateSet: async (setId, updatedFields) => {
      const { currentWorkout } = get();
      const exercise = currentWorkout?.exercises.find((exercise) =>
        exercise.sets.some((set) => set.id === setId)
      );

      const setIndex = exercise?.sets?.findIndex((set) => set.id === setId);

      if (!exercise || setIndex === undefined || setIndex === -1) {
        return;
      }

      const updatedSet = await updateSet(
        exercise.sets[setIndex],
        updatedFields
      );

      set((state) => {
        const stateExercise = state.currentWorkout?.exercises.find((ex) =>
          ex.sets.some((set) => set.id === setId)
        );
        const stateSetIndex = stateExercise?.sets?.findIndex(
          (set) => set.id === setId
        );
        if (
          stateExercise &&
          stateSetIndex !== undefined &&
          stateSetIndex !== -1
        ) {
          stateExercise.sets[stateSetIndex] = updatedSet;
        }
      });
    },
    deleteSet: (setId) => {
      deleteSet(setId); // delete at the database layer
      set((state) => {
        if (!state.currentWorkout) {
          return;
        }
        const exercise = state.currentWorkout.exercises.find((exercise) =>
          exercise.sets.some((set) => set.id === setId)
        );
        if (!exercise) {
          return;
        }
        exercise.sets = exercise.sets.filter((set) => set.id !== setId);

        if (exercise.sets.length === 0) {
          // that was the last set
          state.currentWorkout.exercises = state.currentWorkout.exercises.filter(
            (ex) => ex.id !== exercise.id
          );
        }
      });
    },

    deleteWorkout: async (workoutId: string) => {
      await deleteWorkoutService(workoutId);

      set((state) => {
        state.workouts = state.workouts.filter((w) => w.id !== workoutId);
      });
    },

    dismissValidationError: () => {
      set((state) => {
        state.showValidationAlert = false;
        state.validationError = null;
      });
    },
  })),
);


// Define the new store for UserProfile
type ProfileState = {
  userProfile: UserProfile | null;
  themePreference: 'light' | 'dark' | 'system';
};

type ProfileActions = {
  loadUserProfile: () => Promise<void>;
  loadThemePreference: () => Promise<void>;
  saveUserProfile: (profile: UserProfile) => Promise<void>;
  deleteUserProfile: () => Promise<void>;
  setThemePreference: (preference: 'light' | 'dark' | 'system') => void;
};

const THEME_PREFERENCE_KEY = 'themePreference';

export const useProfile = create<ProfileState & ProfileActions>()(
  immer((set) => ({
    userProfile: null,
    themePreference: 'system', // Default to system theme

    loadUserProfile: async () => {
      const profile = await getUserProfile();
      set((state) => {
        state.userProfile = profile;
      });
    },

    loadThemePreference: async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_PREFERENCE_KEY);
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          set((state) => {
            state.themePreference = saved;
          });
        }
      } catch (error) {
        console.warn('Failed to load theme preference', error);
      }
    },

    saveUserProfile: async (profile) => {
      const existingProfile = await getUserProfile();
      
      // Save history entry if weight or height changed
      if (existingProfile && 
          (existingProfile.weight !== profile.weight || existingProfile.height !== profile.height)) {
        await saveWeightHistoryEntry(profile.weight, profile.height);
      }
      
      await saveUserProfileDB(profile);
      set((state) => {
        state.userProfile = profile;
      });
    },

    deleteUserProfile: async () => {
      await deleteUserProfileDB();
      set((state) => {
        state.userProfile = null;
      });
    },

    setThemePreference: (preference) => {
      set((state) => {
        state.themePreference = preference;
      });
      AsyncStorage.setItem(THEME_PREFERENCE_KEY, preference).catch((error) =>
        console.warn('Failed to save theme preference', error)
      );
    },
  }))
);

// New Chat Store
type ChatState = {
  chatSessions: ChatSession[];
  currentChatSessionId: string | null;
  messages: Message[];
};

type ChatActions = {
  loadChatSessions: () => Promise<void>;
  loadMessages: (sessionId: string) => Promise<void>;
  startNewChat: (initialPrompt?: string) => Promise<void>;
  addMessage: (type: 'user' | 'bot', text: string, botResponseContent?: BotResponseContent | { response: string }) => Promise<void>;
  setCurrentChatSession: (sessionId: string | null) => Promise<void>;
  deleteChatSession: (sessionId: string) => Promise<void>;
  deleteAllChatHistory: () => Promise<void>; // For Reset App button
};

export const useChat = create<ChatState & ChatActions>()(
  immer((set, get) => ({
    chatSessions: [],
    currentChatSessionId: null,
    messages: [],

    loadChatSessions: async () => {
      const sessions = await getAllChatSessions();
      set((state) => {
        state.chatSessions = sessions;
      });
    },

    loadMessages: async (sessionId: string) => {
      const messages = await getChatMessages(sessionId);
      set((state) => {
        state.messages = messages.map(msg => ({
          id: msg.id,
          type: msg.type,
          text: msg.text,
          botResponseContent: msg.botResponseContent, // Include structured content
        }));
        state.currentChatSessionId = sessionId;
      });
    },

    startNewChat: async (initialPrompt?: string) => {
      const newSessionTitle = dayjs().format('YYYY-MM-DD HH:mm'); // Example title
      const newSession = await createChatSession(newSessionTitle);
      
      set((state) => {
        state.chatSessions.unshift(newSession); // Add to top
        state.currentChatSessionId = newSession.id;
        state.messages = [];
      });

      if (initialPrompt) {
        // Automatically add the initial prompt as a user message
        await get().addMessage('user', initialPrompt);
      }
    },

    addMessage: async (type: 'user' | 'bot', text: string, botResponseContent?: BotResponseContent | { response: string }) => {
      const { currentChatSessionId } = get();
      if (!currentChatSessionId) {
        console.error("No active chat session to add message to.");
        return;
      }
      const newMessage = await saveChatMessage(currentChatSessionId, type, text, botResponseContent);
      set((state) => {
        state.messages.push({
          id: newMessage.id,
          type: newMessage.type,
          text: newMessage.text,
          botResponseContent: newMessage.botResponseContent,
        });
      });
    },

    setCurrentChatSession: async (sessionId: string | null) => {
      set((state) => {
        state.currentChatSessionId = sessionId;
        state.messages = []; // Clear messages when switching sessions
      });
      if (sessionId) {
        await get().loadMessages(sessionId);
      }
    },

    deleteChatSession: async (sessionId: string) => {
      await deleteChatSessionDB(sessionId); // Assuming deleteChatSessionDB is from src/db/chat.ts
      set((state) => {
        state.chatSessions = state.chatSessions.filter(s => s.id !== sessionId);
        if (state.currentChatSessionId === sessionId) {
          state.currentChatSessionId = null;
          state.messages = [];
        }
      });
    },

    deleteAllChatHistory: async () => {
      await deleteAllChatHistoryDB();
      set((state) => {
        state.chatSessions = [];
        state.currentChatSessionId = null;
        state.messages = [];
      });
    },
  }))
);
