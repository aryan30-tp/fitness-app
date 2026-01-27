import { render as rtlRender, RenderOptions } from '@testing-library/react-native';
import React from 'react';

/**
 * Custom render function that wraps components with necessary providers
 */
export function render(ui: React.ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  return rtlRender(ui, {
    ...options,
  });
}

// Re-export everything from React Native Testing Library
export * from '@testing-library/react-native';
