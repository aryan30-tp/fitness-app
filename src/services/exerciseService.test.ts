import { getExerciseTotalWeight } from '@/services/exerciseService';
import { ExerciseWithSets } from '@/types/models';

describe('exercise service', () => {
  describe('getExerciseTotalWeight', () => {
    it('should calculate total weight across all sets', () => {
      const exercise: ExerciseWithSets = {
        id: 'ex1',
        name: 'Bench Press',
        workoutId: '1',
        sets: [
          { id: 'set1', reps: 10, weight: 50, exerciseId: 'ex1' },
          { id: 'set2', reps: 8, weight: 60, exerciseId: 'ex1' },
          { id: 'set3', reps: 6, weight: 70, exerciseId: 'ex1' },
        ],
      };

      const total = getExerciseTotalWeight(exercise);

      // (50 * 10) + (60 * 8) + (70 * 6) = 500 + 480 + 420 = 1400
      expect(total).toBe(1400);
    });

    it('should return 0 for exercise with no sets', () => {
      const exercise: ExerciseWithSets = {
        id: 'ex1',
        name: 'Bench Press',
        workoutId: '1',
        sets: [],
      };

      const total = getExerciseTotalWeight(exercise);

      expect(total).toBe(0);
    });

    it('should handle sets with no weight', () => {
      const exercise: ExerciseWithSets = {
        id: 'ex1',
        name: 'Push-ups',
        workoutId: '1',
        sets: [
          { id: 'set1', reps: 20, exerciseId: 'ex1' }, // no weight
          { id: 'set2', reps: 15, exerciseId: 'ex1' }, // no weight
        ],
      };

      const total = getExerciseTotalWeight(exercise);

      // Should handle gracefully
      expect(typeof total).toBe('number');
      expect(total >= 0).toBe(true);
    });

    it('should handle mixed sets with and without weight', () => {
      const exercise: ExerciseWithSets = {
        id: 'ex1',
        name: 'Mixed Exercise',
        workoutId: '1',
        sets: [
          { id: 'set1', reps: 10, weight: 50, exerciseId: 'ex1' },
          { id: 'set2', reps: 10, exerciseId: 'ex1' }, // no weight
        ],
      };

      const total = getExerciseTotalWeight(exercise);

      expect(total).toBeGreaterThanOrEqual(500);
    });
  });
});
