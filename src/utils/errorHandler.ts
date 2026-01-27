// Standardized error handling and logging

export type AppError = {
  code: string;
  message: string;
  userMessage: string;
  originalError?: any;
};

export function createAppError(
  code: string,
  message: string,
  userMessage: string,
  originalError?: any
): AppError {
  console.error(`[${code}] ${message}`, originalError);
  return {
    code,
    message,
    userMessage,
    originalError,
  };
}

export function handleAsyncError(error: any, context: string): AppError {
  if (error instanceof Error) {
    if (error.message.includes('Network') || error.message.includes('fetch')) {
      return createAppError(
        'NETWORK_ERROR',
        `Network error in ${context}: ${error.message}`,
        'Unable to connect. Please check your internet connection.',
        error
      );
    }
    
    if (error.message.includes('timeout')) {
      return createAppError(
        'TIMEOUT_ERROR',
        `Request timeout in ${context}`,
        'The request took too long. Please try again.',
        error
      );
    }

    if (error.message.includes('AbortError')) {
      return createAppError(
        'REQUEST_CANCELLED',
        `Request cancelled in ${context}`,
        '',
        error
      );
    }

    return createAppError(
      'UNKNOWN_ERROR',
      `Error in ${context}: ${error.message}`,
      'Something went wrong. Please try again.',
      error
    );
  }

  return createAppError(
    'UNKNOWN_ERROR',
    `Unknown error in ${context}`,
    'Something went wrong. Please try again.',
    error
  );
}
