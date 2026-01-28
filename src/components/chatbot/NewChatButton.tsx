import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useHapticPress } from '@/hooks/useHapticPress';
import { useChat } from '@/store';

export function NewChatButton() {
  const { startNewChat } = useChat();
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];
  const handleNewChat = useHapticPress(() => startNewChat());

  return (
    <Pressable
      onPress={handleNewChat}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.background,
          opacity: pressed ? 0.7 : 1,
          borderColor: theme.tabIconDefault,
        },
      ]}
    >
      <Text style={[styles.buttonText, { color: theme.tint }]}>New Chat</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
