import { useColorScheme as useSystemColorScheme } from 'react-native';

import { useProfile } from '@/store';

// Returns 'light' or 'dark' based on user preference, falling back to system
export function usePreferredColorScheme(): 'light' | 'dark' {
  const systemScheme = useSystemColorScheme() ?? 'light';
  const preference = useProfile((state) => state.themePreference);

  if (preference === 'light' || preference === 'dark') {
    return preference;
  }
  return systemScheme;
}
