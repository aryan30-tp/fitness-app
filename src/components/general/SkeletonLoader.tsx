import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

type SkeletonLoaderProps = {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: any;
  count?: number;
};

export function SkeletonLoader({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
  count = 1,
}: SkeletonLoaderProps) {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const opacity = useSharedValue(0.3);

  React.useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 800 }),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View>
      {Array.from({ length: count }).map((_, i) => (
        <Animated.View
          key={i}
          style={[
            animatedStyle,
            {
              width,
              height,
              borderRadius,
              backgroundColor: theme.tabIconDefault,
              marginBottom: i < count - 1 ? 8 : 0,
            },
            style,
          ]}
        />
      ))}
    </View>
  );
}

export function WorkoutListSkeleton() {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  return (
    <View style={styles.container}>
      {Array.from({ length: 3 }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.card,
            { backgroundColor: theme.background, borderColor: theme.tabIconDefault },
          ]}
        >
          <SkeletonLoader width="60%" height={20} />
          <View style={{ marginTop: 12 }}>
            <SkeletonLoader width="100%" height={16} count={2} />
          </View>
          <View style={{ marginTop: 12 }}>
            <SkeletonLoader width="40%" height={14} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
});
