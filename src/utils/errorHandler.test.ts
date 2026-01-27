import { handleAsyncError, createAppError } from '@/utils/errorHandler';

describe('error handler utilities', () => {
  describe('createAppError', () => {
    it('should create app error with all fields', () => {
      const error = createAppError(
        'TEST_ERROR',
        'Test error message',
        'User friendly message'
      );

      expect(error.code).toBe('TEST_ERROR');
      expect(error.message).toBe('Test error message');
      expect(error.userMessage).toBe('User friendly message');
    });

    it('should include original error if provided', () => {
      const originalError = new Error('Original error');
      const error = createAppError(
        'TEST_ERROR',
        'Test message',
        'User message',
        originalError
      );

      expect(error.originalError).toBe(originalError);
    });
  });

  describe('handleAsyncError', () => {
    it('should detect network errors', () => {
      const networkError = new Error('Network request failed');
      const result = handleAsyncError(networkError, 'fetchData');

      expect(result.code).toBe('NETWORK_ERROR');
      expect(result.userMessage).toContain('internet connection');
    });

    it('should detect timeout errors', () => {
      const timeoutError = new Error('Request timeout');
      const result = handleAsyncError(timeoutError, 'fetchData');

      expect(result.code).toBe('TIMEOUT_ERROR');
      expect(result.userMessage).toContain('too long');
    });

    it('should detect abort errors', () => {
      const abortError = new Error('AbortError');
      const result = handleAsyncError(abortError, 'fetchData');

      expect(result.code).toBe('REQUEST_CANCELLED');
    });

    it('should handle generic errors', () => {
      const genericError = new Error('Some other error');
      const result = handleAsyncError(genericError, 'fetchData');

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.userMessage).toContain('Something went wrong');
    });

    it('should handle non-Error objects', () => {
      const result = handleAsyncError('string error', 'fetchData');

      expect(result.code).toBe('UNKNOWN_ERROR');
    });
  });
});
