import {
  ExerciseSet,
  ExerciseWithSets,
  WorkoutWithExercises,
} from '@/types/models';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import {
  finishWorkout,
  getCurrentWorkoutWithExercises,
  getWorkoutsWithExercises,
  newWorkout,
  deleteWorkout as deleteWorkoutService,
} from '@/services/workoutService';
import { createExercise } from '@/services/exerciseService';
import { createSet, updateSet } from '@/services/setService';
import { deleteSet } from '@/db/sets';

type State = {
  currentWorkout: WorkoutWithExercises | null;
  workouts: WorkoutWithExercises[];
  validationError: string[] | null;
  showValidationAlert: boolean;
};

type Actions = {
  loadWorkouts: () => Promise<void>;

  startWorkout: () => Promise<void>;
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

      // Validate that each exercise has at least one completed set
      const missingDataExercises = currentWorkout.exercises
        .filter((exercise) => {
          const hasCompletedSet = exercise.sets.some(
            (set) => set.reps && set.reps > 0
          );
          return !hasCompletedSet;
        })
        .map((exercise) => `${exercise.name} - Missing reps/weight`);

      if (missingDataExercises.length > 0) {
        set((state) => {
          state.validationError = missingDataExercises;
          state.showValidationAlert = true;
        });
        return;
      }

      const finishedWorkout = await finishWorkout(currentWorkout);

      set((state) => {
        state.currentWorkout = null;
        state.workouts.unshift(finishedWorkout);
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