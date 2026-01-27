import dayjs from 'dayjs';

import { calculateDuration } from '@/utils/time';

describe('time utilities', () => {
  describe('calculateDuration', () => {
    it('should calculate duration in minutes and seconds', () => {
      const start = new Date('2026-01-27T10:00:00');
      const end = new Date('2026-01-27T10:05:30');
      
      const result = calculateDuration(start, end);
      
      expect(result).toBe('05:30');
    });

    it('should handle zero duration', () => {
      const start = new Date('2026-01-27T10:00:00');
      
      const result = calculateDuration(start, start);
      
      expect(result).toBe('00:00');
    });

    it('should handle hours and minutes', () => {
      const start = new Date('2026-01-27T10:00:00');
      const end = new Date('2026-01-27T11:45:20');
      
      const result = calculateDuration(start, end);
      
      expect(result).toBe('1:45:20');
    });

    it('should handle invalid end date', () => {
      const start = new Date('2026-01-27T10:00:00');
      const end = new Date('2026-01-27T09:00:00'); // Before start
      
      const result = calculateDuration(start, end);
      
      // Should handle gracefully (return negative or 0)
      expect(typeof result).toBe('string');
    });
  });
});
