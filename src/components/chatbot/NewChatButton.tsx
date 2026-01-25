import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useChat } from '@/store';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

export function NewChatButton() {
  const { startNewChat } = useChat();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  return (
    <Pressable
      onPress={() => startNewChat()}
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
