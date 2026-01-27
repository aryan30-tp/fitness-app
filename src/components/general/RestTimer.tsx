import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, Pressable } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

import CustomButton from './CustomButton';

interface RestTimerProps {
  visible: boolean;
  onDismiss: () => void;
  seconds?: number;
}

export const RestTimer: React.FC<RestTimerProps> = ({ visible, onDismiss, seconds = 60 }) => {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [isRunning, setIsRunning] = useState(visible);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  useEffect(() => {
    if (!visible) {
      setTimeLeft(seconds);
      setIsRunning(false);
      return;
    }

    setIsRunning(true);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [visible, seconds]);

  const minutes = Math.floor(timeLeft / 60);
  const remainingSeconds = timeLeft % 60;
  const displayTime = `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;

  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
        <Animated.View entering={FadeIn} exiting={FadeOut} style={[styles.container, { backgroundColor: theme.background }]}>
          <Text style={[styles.title, { color: theme.text }]}>Rest Time</Text>
          <Text style={[styles.timer, { color: theme.tint }]}>{displayTime}</Text>
          <Text style={[styles.subtitle, { color: theme.tabIconDefault }]}>
            {isRunning ? 'Get ready for the next set' : 'Rest complete!'}
          </Text>
          <CustomButton title="Continue" onPress={onDismiss} style={{ marginTop: 20 }} />
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    gap: 15,
    minWidth: 280,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  timer: {
    fontSize: 72,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
});
