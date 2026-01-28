import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { View, Text } from '@/components/general/Themed';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useHapticPress } from '@/hooks/useHapticPress';
import { useWorkouts } from '@/store';
import { calculateDuration } from '@/utils/time';



export default function WorkoutHeader() {
  const [timer, setTimer] = useState('0:00');
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const workout = useWorkouts((state) => state.currentWorkout);

  const handleStartPauseLogic = () => {
    if (isRunning) {
      setIsRunning(false);
    } else {
      if (!startTime) {
        setStartTime(new Date());
      }
      setIsRunning(true);
    }
  };

  const handleStartPause = useHapticPress(handleStartPauseLogic);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      if (startTime) {
        const duration = calculateDuration(startTime, new Date());
        setTimer(duration);
      }
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isRunning, startTime]);

  return (
    <View style={{ gap: 10, backgroundColor: 'transparent', marginBottom: 20 }}>
      <Text style={{ fontWeight: 'bold', fontSize: 24 }}>Workout tracker</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable 
          onPress={handleStartPause}
          style={[styles.startButton, { backgroundColor: isRunning ? theme.tint : '#666' }]}
        >
          <Ionicons 
            name={isRunning ? 'pause' : 'play'} 
            size={20} 
            color="#fff" 
            style={{ marginLeft: isRunning ? 0 : 2 }}
          />
          <Text style={styles.buttonText}>{isRunning ? 'Pause' : 'Start'}</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <FontAwesome5 name="clock" size={18} color="gray" />
          <Text style={{ fontSize: 18 }}>{timer}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
