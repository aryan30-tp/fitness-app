import {
  ExerciseSet,
  ExerciseWithSets,
  WorkoutWithExercises,
} from '@/types/models';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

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

// Add new imports at the top
import { getUserProfile, saveUserProfile as saveUserProfileDB, deleteUserProfile as deleteUserProfileDB } from '@/db/profile';
import { UserProfile, WorkoutSuggestion } from '@/types/models';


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
          // Pass initialWeight and initialReps (from suggestedExercise, reps remains empty per request)
          const newSet = await createSet(
            newExercise.id,
            // Convert weight to number only if it's a valid number string, otherwise undefined
            (suggestedExercise.weight && !isNaN(parseFloat(suggestedExercise.weight)))
              ? parseFloat(suggestedExercise.weight)
              : undefined,
            undefined // Leave reps empty for user to fill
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

      // Validate that every set is complete
      const validationErrors: string[] = [];
      currentWorkout.exercises.forEach((exercise) => {
        // if an exercise has no sets, it's also an issue
        if (exercise.sets.length === 0) {
          validationErrors.push(`${exercise.name} - No sets added`);
        }

        exercise.sets.forEach((set, index) => {
          if (!set.reps || set.reps <= 0 || !set.weight || set.weight <= 0) {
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
      const newSet = await createSet(exerciseId);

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
  saveUserProfile: (profile: UserProfile) => Promise<void>;
  deleteUserProfile: () => Promise<void>;
  setThemePreference: (preference: 'light' | 'dark' | 'system') => void;
};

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

    saveUserProfile: async (profile) => {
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
    },
  }))
);
