import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

type ChatHistoryButtonProps = {
  onPress: () => void;
};

export function ChatHistoryButton({ onPress }: ChatHistoryButtonProps) {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Ionicons name="time-outline" size={24} color={theme.tint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    marginRight: 10,
    padding: 5,
  },
});
