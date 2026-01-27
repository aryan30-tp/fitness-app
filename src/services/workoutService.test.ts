import { getWorkoutTotalWeight } from '@/services/workoutService';
import { WorkoutWithExercises } from '@/types/models';

describe('workout service', () => {
  describe('getWorkoutTotalWeight', () => {
    it('should calculate total weight across all exercises', () => {
      const workout: WorkoutWithExercises = {
        id: '1',
        createdAt: new Date(),
        finishedAt: new Date(),
        exercises: [
          {
            id: 'ex1',
            name: 'Bench Press',
            workoutId: '1',
            sets: [
              { id: 'set1', reps: 10, weight: 50, exerciseId: 'ex1' },
              { id: 'set2', reps: 8, weight: 60, exerciseId: 'ex1' },
            ],
          },
          {
            id: 'ex2',
            name: 'Squats',
            workoutId: '1',
            sets: [
              { id: 'set3', reps: 12, weight: 80, exerciseId: 'ex2' },
            ],
          },
        ],
      };

      const total = getWorkoutTotalWeight(workout);

      // (50 * 10) + (60 * 8) + (80 * 12) = 500 + 480 + 960 = 1940
      expect(total).toBe(1940);
    });

    it('should return 0 for workout with no exercises', () => {
      const workout: WorkoutWithExercises = {
        id: '1',
        createdAt: new Date(),
        finishedAt: new Date(),
        exercises: [],
      };

      const total = getWorkoutTotalWeight(workout);

      expect(total).toBe(0);
    });

    it('should return 0 for exercises with no sets', () => {
      const workout: WorkoutWithExercises = {
        id: '1',
        createdAt: new Date(),
        finishedAt: new Date(),
        exercises: [
          {
            id: 'ex1',
            name: 'Bench Press',
            workoutId: '1',
            sets: [],
          },
        ],
      };

      const total = getWorkoutTotalWeight(workout);

      expect(total).toBe(0);
    });

    it('should handle sets without weight', () => {
      const workout: WorkoutWithExercises = {
        id: '1',
        createdAt: new Date(),
        finishedAt: new Date(),
        exercises: [
          {
            id: 'ex1',
            name: 'Cardio',
            workoutId: '1',
            sets: [
              { id: 'set1', reps: 30, exerciseId: 'ex1' }, // no weight
            ],
          },
        ],
      };

      const total = getWorkoutTotalWeight(workout);

      // Should handle gracefully, likely 0
      expect(typeof total).toBe('number');
      expect(total >= 0).toBe(true);
    });
  });
});
