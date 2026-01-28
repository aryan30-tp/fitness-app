import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs'; // New Import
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
import { saveCustomExercise as saveCustomExerciseDB } from '@/db/customExercises';
import { getUserProfile, saveUserProfile as saveUserProfileDB, deleteUserProfile as deleteUserProfileDB } from '@/db/profile';
import { deleteSet } from '@/db/sets';
import { saveWeightHistoryEntry } from '@/db/weightHistory';
import { getAllWorkoutTemplates, saveWorkoutTemplate as saveWorkoutTemplateDB, deleteWorkoutTemplate as deleteWorkoutTemplateDB, WorkoutTemplate } from '@/db/workoutTemplates';
import { createExercise } from '@/services/exerciseService';
import { createSet, updateSet } from '@/services/setService';
import {
  finishWorkout as finishWorkoutService,
  getCurrentWorkoutWithExercises,
  getWorkoutsWithExercises,
  newWorkout,
  deleteWorkout as deleteWorkoutService,
} from '@/services/workoutService';


// Add new imports at the top
import { UserProfile, WorkoutSuggestion } from '@/types/models';
import {
  ExerciseSet,
  ExerciseWithSets,
  WorkoutWithExercises,
  ChatSession, // New Import
  ChatMessage, // New Import
  Message, // New Import
  BotResponseContent, // New Import
} from '@/types/models';
import { getExerciseMetadata, inferMetaFromSuggestion } from '@/utils/exerciseMetadata';


type State = {
  currentWorkout: WorkoutWithExercises | null;
  workouts: WorkoutWithExercises[];
  templates: WorkoutTemplate[];
  validationError: string[] | null;
  showValidationAlert: boolean;
};

type Actions = {
  loadWorkouts: () => Promise<void>;
  loadTemplates: () => Promise<void>;

  startWorkout: () => Promise<void>;
  startWorkoutWithExercises: (workoutSuggestion: WorkoutSuggestion) => Promise<void>; // New action
  startWorkoutFromTemplate: (exercises: ExerciseWithSets[]) => Promise<void>; // New action for templates
  finishWorkout: () => Promise<void>;

  addExercise: (name: string) => Promise<void>;

  addSet: (exerciseId: string) => Promise<void>;
  updateExerciseSet: (
    setId: string,
    updatedFields: Pick<ExerciseSet, 'reps' | 'weight'>
  ) => Promise<void>;

  deleteSet: (setId: string) => Promise<void>;
  deleteWorkout: (workoutId: string) => Promise<void>;
  saveWorkoutTemplate: (name: string, exercises: ExerciseWithSets[]) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  deleteAllTemplates: () => Promise<void>;

  dismissValidationError: () => void;
};

export const useWorkouts = create<State & Actions>()(
  immer((set, get) => ({
    // State
    currentWorkout: null,
    workouts: [],
    templates: [],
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

      // Batch collect custom exercises to save
      const customExercisesToSave: Array<{ meta: any, name: string }> = [];
      
      // Load built-in list once before loop
      const builtInList = (await import('@/data/exercises')).default;

      for (const suggestedExercise of workoutSuggestion.exercises) {
        try {
          const meta = inferMetaFromSuggestion(suggestedExercise);
          const isBuiltIn = builtInList.some((ex: any) => ex.name.toLowerCase() === suggestedExercise.name.toLowerCase());
          if (!isBuiltIn) {
            customExercisesToSave.push({ meta, name: suggestedExercise.name });
          }

          const newExercise = await createExercise(suggestedExercise.name, workout.id, meta.requiresWeight);
          let sets: ExerciseSet[] = [];
          for (let i = 0; i < suggestedExercise.sets; i++) {
            // Parse reps from suggestion (handles "8-12" -> 8, "to failure" -> undefined, or time strings)
            let initialReps: number | undefined;
            const repsMatch = suggestedExercise.reps.match(/\d+/);
            if (repsMatch) {
              initialReps = parseInt(repsMatch[0], 10);
            }

            const parsedWeight = (suggestedExercise.weight && !isNaN(parseFloat(suggestedExercise.weight)))
              ? parseFloat(suggestedExercise.weight)
              : undefined;

            const newSet = await createSet(
              newExercise.id,
              parsedWeight,
              initialReps, // Use parsed reps/time from suggestion
              meta.requiresWeight
            );
            sets.push(newSet);
          }
          exercisesWithSets.push({ ...newExercise, sets: sets });
        } catch (error) {
          console.error(`Failed to create exercise ${suggestedExercise.name}:`, error);
          // Continue with other exercises instead of failing entire workout
        }
      }

      // Batch save all custom exercises in parallel
      if (customExercisesToSave.length > 0) {
        const results = await Promise.allSettled(
          customExercisesToSave.map(({ meta, name }) => 
            saveCustomExerciseDB(
              Date.now().toString() + Math.random().toString(), // Generate unique ID
              meta.name,
              'Custom', // Default muscle group for chatbot exercises
              meta.requiresWeight,
              meta.usesTime
            )
          )
        );
        results.forEach((result, index) => {
          if (result.status === 'rejected') {
            console.error(`Failed to save custom exercise ${customExercisesToSave[index].name}:`, result.reason);
          }
        });
      }

      set((state) => {
        state.currentWorkout = {
          ...workout,
          exercises: exercisesWithSets,
        };
      });
    }, // End of new action

    startWorkoutFromTemplate: async (templateExercises: ExerciseWithSets[]) => {
      const workout = await newWorkout();
      let exercisesWithSets: ExerciseWithSets[] = [];

      for (const templateExercise of templateExercises) {
        try {
          const newExercise = await createExercise(
            templateExercise.name,
            workout.id,
            // Check if it's a bodyweight/time-based exercise by looking at existing sets
            templateExercise.sets.length > 0 
              ? !isNaN(templateExercise.sets[0].weight || NaN) && !isNaN(templateExercise.sets[0].weight!)
              : true
          );

          let sets: ExerciseSet[] = [];
          for (const templateSet of templateExercise.sets) {
            const newSet = await createSet(
              newExercise.id,
              isNaN(templateSet.weight || NaN) ? undefined : templateSet.weight,
              templateSet.reps,
              !isNaN(templateSet.weight || NaN) && !isNaN(templateSet.weight!)
            );
            sets.push(newSet);
          }

          // If no sets from template, add one empty set
          if (sets.length === 0) {
            sets.push(
              await createSet(newExercise.id, undefined, undefined, true)
            );
          }

          exercisesWithSets.push({ ...newExercise, sets });
        } catch (error) {
          console.error(`Failed to create exercise ${templateExercise.name}:`, error);
        }
      }

      set((state) => {
        state.currentWorkout = {
          ...workout,
          exercises: exercisesWithSets,
        };
      });
    },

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

      // Validate that every set is complete
      const validationErrors: string[] = [];
      
      // Pre-load all metadata in parallel to avoid sequential async calls
      const metadataCache = new Map<string, { requiresWeight: boolean }>();
      const metadataResults = await Promise.allSettled(
        currentWorkout.exercises.map(async (exercise) => {
          const meta = await getExerciseMetadata(exercise.name);
          return { name: exercise.name, requiresWeight: meta.requiresWeight };
        })
      );
      
      // Populate cache with successful results, use defaults for failures
      metadataResults.forEach((result) => {
        if (result.status === 'fulfilled') {
          metadataCache.set(result.value.name, { requiresWeight: result.value.requiresWeight });
        }
      });

      for (const exercise of currentWorkout.exercises) {
        // if an exercise has no sets, it's also an issue
        if (exercise.sets.length === 0) {
          validationErrors.push(`${exercise.name} - No sets added`);
        }

        // Get cached metadata
        const requiresWeight = metadataCache.get(exercise.name)?.requiresWeight ?? true;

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
      }

      if (validationErrors.length > 0) {
        set((state) => {
          state.validationError = validationErrors;
          state.showValidationAlert = true;
        });
        return;
      }

      try {
        await finishWorkoutService(currentWorkout);
        const workouts = await getWorkoutsWithExercises();

        set((state) => {
          state.currentWorkout = null;
          state.workouts = workouts;
          state.validationError = null;
          state.showValidationAlert = false;
        });
      } catch (error) {
        console.error('Failed to finish workout:', error);
        set((state) => {
          state.validationError = ['Failed to save workout. Please try again.'];
          state.showValidationAlert = true;
        });
        throw error;
      }
    },

    addExercise: async (name: string) => {
      const { currentWorkout } = get();
      if (!currentWorkout) {
        console.warn('Cannot add exercise: no active workout');
        return;
      }

      const meta = await getExerciseMetadata(name);
      const newExercise = await createExercise(name, currentWorkout.id, meta.requiresWeight);

      set((state) => {
        if (state.currentWorkout) {
          state.currentWorkout.exercises.push(newExercise);
        }
      });
    },

    addSet: async (exerciseId) => {
      const { currentWorkout } = get();
      if (!currentWorkout) {
        console.warn('Cannot add set: no active workout');
        return;
      }
      
      const exercise = currentWorkout.exercises.find(
        (e) => e.id === exerciseId
      );
      if (!exercise) {
        console.warn('Cannot add set: exercise not found');
        return;
      }

      // Find exercise metadata to determine if weight is required
      const meta = await getExerciseMetadata(exercise.name);
      const requiresWeight = meta.requiresWeight !== false;

      try {
          const newSet = await createSet(exerciseId, undefined, undefined, requiresWeight);

        set((state) => {
          const exercise = state.currentWorkout?.exercises.find(
            (e) => e.id === exerciseId
          );
          if (exercise) {
            exercise.sets.push(newSet);
          }
        });
      } catch (error) {
        console.error('Failed to add set:', error);
      }
    },

    updateExerciseSet: async (setId, updatedFields) => {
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
    deleteSet: async (setId) => {
      try {
        await deleteSet(setId); // delete at the database layer
        set((state) => {
          if (!state.currentWorkout) {
            return;
          }
          // Find and remove the set
          const exerciseIndex = state.currentWorkout.exercises.findIndex((ex) =>
            ex.sets.some((s) => s.id === setId)
          );
          
          if (exerciseIndex === -1) {
            return;
          }

          const exercise = state.currentWorkout.exercises[exerciseIndex];
          exercise.sets = exercise.sets.filter((set) => set.id !== setId);

          // If exercise has no sets left, remove it
          if (exercise.sets.length === 0) {
            state.currentWorkout.exercises.splice(exerciseIndex, 1);
          }
        });
      } catch (error) {
        console.error('Failed to delete set:', error);
      }
    },

    deleteWorkout: async (workoutId: string) => {
      await deleteWorkoutService(workoutId);

      set((state) => {
        state.workouts = state.workouts.filter((w) => w.id !== workoutId);
      });
    },

    loadTemplates: async () => {
      const templates = await getAllWorkoutTemplates();
      set((state) => {
        state.templates = templates;
      });
    },

    saveWorkoutTemplate: async (name: string, exercises: ExerciseWithSets[]) => {
      await saveWorkoutTemplateDB(name, exercises);
      // Reload templates after saving
      const templates = await getAllWorkoutTemplates();
      set((state) => {
        state.templates = templates;
      });
    },

    deleteTemplate: async (id: string) => {
      await deleteWorkoutTemplateDB(id);
      set((state) => {
        state.templates = state.templates.filter((t) => t.id !== id);
      });
    },

    deleteAllTemplates: async () => {
      // Delete each template from database
      const currentTemplates = get().templates;
      for (const template of currentTemplates) {
        await deleteWorkoutTemplateDB(template.id);
      }
      set((state) => {
        state.templates = [];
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
