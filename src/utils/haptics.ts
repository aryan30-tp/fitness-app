import * as Haptics from 'expo-haptics';

/**
 * Haptic feedback utilities for user interactions
 * Provides consistent haptic feedback across the app
 */

export const hapticFeedback = {
  // Light feedback for selections
  lightTap: () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      // Silently fail on devices without haptic support
    }
  },

  // Medium feedback for button presses
  mediumTap: () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {
      // Silently fail on devices without haptic support
    }
  },

  // Strong feedback for important actions
  strongTap: () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (e) {
      // Silently fail on devices without haptic support
    }
  },

  // Selection feedback (brief vibration)
  selection: () => {
    try {
      Haptics.selectionAsync();
    } catch (e) {
      // Silently fail on devices without haptic support
    }
  },

  // Success notification
  success: () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      // Silently fail on devices without haptic support
    }
  },

  // Warning notification
  warning: () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (e) {
      // Silently fail on devices without haptic support
    }
  },

  // Error notification
  error: () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (e) {
      // Silently fail on devices without haptic support
    }
  },
};
