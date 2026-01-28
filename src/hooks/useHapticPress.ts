import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { useProfile } from '@/store';

/**
 * Hook that returns a wrapped onPress callback with haptic feedback
 * Automatically checks user settings to enable/disable haptics
 * Usage: onPress={useHapticPress(yourCallback)}
 */
export const useHapticPress = (callback?: () => void | Promise<void>) => {
  const userProfile = useProfile((state) => state.userProfile);

  return useCallback(async () => {
    // Trigger haptic if enabled in settings
    if (userProfile?.hapticFeedbackEnabled !== false) {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) {
        // Silently fail on devices without haptic support
      }
    }

    // Execute the callback if provided
    if (callback) {
      try {
        await callback();
      } catch (error) {
        // Re-throw to let the caller handle
        throw error;
      }
    }
  }, [callback, userProfile?.hapticFeedbackEnabled]);
};
