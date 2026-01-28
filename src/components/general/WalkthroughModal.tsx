import { Ionicons } from '@expo/vector-icons';
import React, { useState, useEffect, memo } from 'react';
import {
  Modal,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
  withDelay,
  SharedValue,
} from 'react-native-reanimated';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

import CustomButton from './CustomButton';
import { View, Text } from './Themed';


const SCREEN_WIDTH = Dimensions.get('window').width;

type Step = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  demo: 'swipe' | 'chat' | 'bmi' | 'workout' | 'analytics' | 'calendar' | 'recovery' | 'template' | 'custom';
};

const STEPS: Step[] = [
  {
    icon: 'fitness',
    title: 'Track Your Workouts',
    subtitle: 'Create workouts, add exercises, log sets',
    demo: 'workout',
  },
  {
    icon: 'bookmarks',
    title: 'Workout Templates',
    subtitle: 'Save routines and reuse them instantly',
    demo: 'template',
  },
  {
    icon: 'add-circle',
    title: 'Custom Exercises',
    subtitle: 'Create your own exercises and muscle groups',
    demo: 'custom',
  },
  {
    icon: 'swap-horizontal',
    title: 'Swipe to Delete',
    subtitle: 'Swipe left on any item to remove it',
    demo: 'swipe',
  },
  {
    icon: 'chatbubble-ellipses',
    title: 'AI Fitness Coach',
    subtitle: 'Get personalized workout suggestions',
    demo: 'chat',
  },
  {
    icon: 'stats-chart',
    title: 'Track Your Progress',
    subtitle: 'Monitor BMI and body metrics over time',
    demo: 'bmi',
  },
  {
    icon: 'bar-chart',
    title: 'Workout Analytics',
    subtitle: 'View volume trends and personal records',
    demo: 'analytics',
  },
  {
    icon: 'calendar',
    title: 'Calendar View',
    subtitle: 'See your workout history with a heatmap',
    demo: 'calendar',
  },
  {
    icon: 'heart-circle',
    title: 'Recovery Tracking',
    subtitle: 'Log sleep, energy, and soreness levels',
    demo: 'recovery',
  },
];

type ThemeColors = { tint: string; text: string; tabIconDefault: string; textInputBackground: string };

function SwipeDemo({ theme }: { theme: ThemeColors }) {
  const translateX = useSharedValue(0);
  const [demoType, setDemoType] = useState<'workout' | 'set' | 'exercise'>('workout');

  useEffect(() => {
    const cycle = () => {
      translateX.value = withSequence(
        withDelay(500, withTiming(-80, { duration: 600 })),
        withDelay(800, withTiming(0, { duration: 600 }))
      );
    };
    
    cycle();
    
    const interval = setInterval(() => {
      setDemoType((prev) => {
        if (prev === 'workout') return 'set';
        if (prev === 'set') return 'exercise';
        return 'workout';
      });
      cycle();
    }, 2500);
    
    return () => clearInterval(interval);
  }, [translateX]);

  const itemStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const deleteStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -20 ? 1 : 0,
  }));

  const configs: Record<'workout' | 'set' | 'exercise', { icon: keyof typeof Ionicons.glyphMap; text: string; color: string; hint: string }> = {
    workout: { icon: 'barbell', text: 'Workout', color: theme.tint, hint: 'Swipe Left to Delete' },
    set: { icon: 'fitness', text: 'Set: 10 reps × 50kg', color: theme.tint, hint: 'Swipe Left to Delete' },
    exercise: { icon: 'close-circle', text: 'Top-Right Finish Button', color: '#22c55e', hint: 'Swipe finish button in exercise screen' },
  };

  const config = configs[demoType];

  return (
    <View style={styles.demoContainer}>
      <View style={styles.demoBox}>
        <Animated.View style={[styles.swipeItem, { backgroundColor: theme.textInputBackground }, itemStyle]}>
          <Ionicons name={config.icon} size={24} color={config.color} />
          <Text style={{ color: theme.text, marginLeft: 12 }}>{config.text}</Text>
        </Animated.View>
        <Animated.View style={[styles.deleteButton, deleteStyle]}>
          <Ionicons name="trash" size={24} color="#fff" />
        </Animated.View>
      </View>
      <View style={styles.swipeHint}>
        <Ionicons name="arrow-back" size={20} color={theme.tint} />
        <Text style={[styles.hintText, { color: theme.tint }]}>
          {config.hint}
        </Text>
      </View>
    </View>
  );
}


function ChatDemo({ theme }: { theme: ThemeColors }) {
  const opacity1 = useSharedValue(0);
  const opacity2 = useSharedValue(0);
  const scaleGo = useSharedValue(1);
  const scaleNo = useSharedValue(1);

  useEffect(() => {
    opacity1.value = withRepeat(
      withSequence(
        withDelay(300, withTiming(1, { duration: 400 })),
        withDelay(1500, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
    opacity2.value = withRepeat(
      withSequence(
        withDelay(800, withTiming(1, { duration: 400 })),
        withDelay(1000, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
    scaleGo.value = withRepeat(
      withSequence(
        withDelay(200, withTiming(1.05, { duration: 400 })),
        withTiming(1, { duration: 400 })
      ),
      -1,
      true
    );
    scaleNo.value = withRepeat(
      withSequence(
        withDelay(600, withTiming(1.05, { duration: 400 })),
        withTiming(1, { duration: 400 })
      ),
      -1,
      true
    );
  }, [opacity1, opacity2, scaleGo, scaleNo]);

  const message1Style = useAnimatedStyle(() => ({ opacity: opacity1.value }));
  const message2Style = useAnimatedStyle(() => ({ opacity: opacity2.value }));
  const goStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleGo.value }] }));
  const noStyle = useAnimatedStyle(() => ({ transform: [{ scale: scaleNo.value }] }));

  return (
    <View style={styles.demoContainer}>
      <Animated.View style={[styles.chatBubble, { backgroundColor: theme.tint }, message1Style]}>
        <Text style={styles.chatText}>Give me a chest workout</Text>
      </Animated.View>
      <Animated.View style={[styles.chatBubble, { backgroundColor: theme.textInputBackground, alignSelf: 'flex-start' }, message2Style]}>
        <Text style={[styles.chatText, { color: theme.text }]}>Here's your plan...</Text>
      </Animated.View>
      <View style={styles.chatActionsRow}>
        <Animated.View style={[styles.chatAction, styles.chatActionGo, goStyle]}>
          <Ionicons name="play" size={16} color="#fff" />
          <Text style={styles.chatActionText}>GO</Text>
          <Text style={styles.chatActionSub}>Use suggested workout</Text>
        </Animated.View>
        <Animated.View style={[styles.chatAction, styles.chatActionNo, noStyle]}>
          <Ionicons name="close" size={16} color="#fff" />
          <Text style={styles.chatActionText}>NO</Text>
          <Text style={styles.chatActionSub}>Decline & continue chat</Text>
        </Animated.View>
      </View>
    </View>
  );
}

function BMIDemo({ theme }: { theme: ThemeColors }) {
  const bmiScale = useSharedValue(0.8);
  const weightScale = useSharedValue(0.8);
  const changeScale = useSharedValue(0.8);

  useEffect(() => {
    bmiScale.value = withRepeat(
      withSequence(
        withDelay(200, withTiming(1, { duration: 600 })),
        withDelay(1000, withTiming(1, { duration: 0 })),
        withTiming(0.8, { duration: 0 })
      ),
      -1,
      false
    );

    weightScale.value = withRepeat(
      withSequence(
        withDelay(400, withTiming(1, { duration: 600 })),
        withDelay(800, withTiming(1, { duration: 0 })),
        withTiming(0.8, { duration: 0 })
      ),
      -1,
      false
    );

    changeScale.value = withRepeat(
      withSequence(
        withDelay(600, withTiming(1, { duration: 600 })),
        withDelay(600, withTiming(1, { duration: 0 })),
        withTiming(0.8, { duration: 0 })
      ),
      -1,
      false
    );
  }, [bmiScale, weightScale, changeScale]);

  const bmiStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bmiScale.value }],
  }));

  const weightStyle = useAnimatedStyle(() => ({
    transform: [{ scale: weightScale.value }],
  }));

  const changeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: changeScale.value }],
  }));

  return (
    <View style={styles.demoContainer}>
      <View style={styles.bmiStatsContainer}>
        <Animated.View style={[styles.bmiStatCard, { backgroundColor: `${theme.tint}15` }, bmiStyle]}>
          <Ionicons name="fitness" size={24} color={theme.tint} />
          <Text style={[styles.bmiStatValue, { color: theme.tint }]}>22.5</Text>
          <View style={[styles.bmiBadge, { backgroundColor: '#10B981' }]}>
            <Text style={styles.bmiBadgeText}>Normal</Text>
          </View>
        </Animated.View>

        <Animated.View style={[styles.bmiStatCard, { backgroundColor: `${theme.tint}15` }, weightStyle]}>
          <Ionicons name="body" size={24} color={theme.tint} />
          <Text style={[styles.bmiStatValue, { color: theme.tint }]}>70.5</Text>
          <Text style={[styles.bmiStatLabel, { color: theme.text }]}>kg</Text>
        </Animated.View>

        <Animated.View style={[styles.bmiStatCard, { backgroundColor: `${theme.tint}15` }, changeStyle]}>
          <Ionicons name="trending-down" size={24} color="#10B981" />
          <Text style={[styles.bmiStatValue, { color: '#10B981' }]}>-1.2</Text>
          <Text style={[styles.bmiStatLabel, { color: theme.text }]}>BMI Change</Text>
        </Animated.View>
      </View>
    </View>
  );
}

const AnimatedDot = memo(({ point, index, theme }: { point: { x: number; y: number }; index: number; theme: ThemeColors }) => {
  const dotOpacity = useSharedValue(0);
  
  useEffect(() => {
    dotOpacity.value = withRepeat(
      withSequence(
        withDelay(300 + index * 300, withTiming(1, { duration: 300 })),
        withDelay(800, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
  }, [dotOpacity, index]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.linePoint,
        {
          left: `${point.x}%`,
          top: `${point.y}%`,
          backgroundColor: theme.tint,
        },
        dotStyle,
      ]}
    />
  );
});

AnimatedDot.displayName = 'AnimatedDot';

const AnimatedLine = memo(({ point, nextPoint, index, theme }: { point: { x: number; y: number }; nextPoint: { x: number; y: number }; index: number; theme: ThemeColors }) => {
  const lineOpacity = useSharedValue(0);
  const lineWidth = useSharedValue(0);
  
  useEffect(() => {
    lineOpacity.value = withRepeat(
      withSequence(
        withDelay(300 + index * 300, withTiming(1, { duration: 100 })),
        withDelay(1100, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
    lineWidth.value = withRepeat(
      withSequence(
        withDelay(300 + index * 300, withTiming(1, { duration: 300 })),
        withDelay(1100, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
  }, [lineOpacity, lineWidth, index]);

  const lineStyle = useAnimatedStyle(() => ({
    opacity: lineOpacity.value,
    transform: [{ scaleX: lineWidth.value }],
  }));

  const length = Math.sqrt(
    Math.pow((nextPoint.x - point.x), 2) + Math.pow((nextPoint.y - point.y), 2)
  );
  const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * (180 / Math.PI);

  return (
    <Animated.View
      style={[
        styles.connectingLine,
        {
          left: `${point.x}%`,
          top: `${point.y}%`,
          width: `${length}%`,
          backgroundColor: theme.tint,
          transform: [{ rotate: `${angle}deg` }],
        },
        lineStyle,
      ]}
    />
  );
});

AnimatedLine.displayName = 'AnimatedLine';

function WorkoutDemo({ theme }: { theme: ThemeColors }) {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withDelay(400, withTiming(1, { duration: 500 })),
        withDelay(1000, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
  }, [scale]);

  const plusStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: scale.value,
  }));

  return (
    <View style={styles.demoContainer}>
      <View style={[styles.workoutBox, { backgroundColor: theme.textInputBackground }]}>
        <Ionicons name="barbell" size={32} color={theme.tint} />
        <Text style={{ color: theme.text, marginTop: 8 }}>Workout</Text>
      </View>
      <Animated.View style={[styles.plusIcon, plusStyle]}>
        <Ionicons name="add-circle" size={48} color={theme.tint} />
      </Animated.View>
    </View>
  );
}

function AnalyticsDemo({ theme }: { theme: ThemeColors }) {
  const bar1Height = useSharedValue(0.4);
  const bar2Height = useSharedValue(0.6);
  const bar3Height = useSharedValue(0.5);
  const bar4Height = useSharedValue(0.8);
  const bar5Height = useSharedValue(0.7);

  useEffect(() => {
    const animateBar = (sharedValue: any, delayMs: number, finalHeight: number) => {
      sharedValue.value = withRepeat(
        withSequence(
          withDelay(delayMs, withTiming(finalHeight, { duration: 600 })),
          withDelay(1000, withTiming(finalHeight, { duration: 0 })),
          withTiming(0.3, { duration: 0 })
        ),
        -1,
        false
      );
    };

    animateBar(bar1Height, 100, 0.4);
    animateBar(bar2Height, 200, 0.6);
    animateBar(bar3Height, 300, 0.5);
    animateBar(bar4Height, 400, 0.8);
    animateBar(bar5Height, 500, 0.7);
  }, [bar1Height, bar2Height, bar3Height, bar4Height, bar5Height]);

  const createBarStyle = (sharedValue: any) => {
    return useAnimatedStyle(() => ({
      height: `${sharedValue.value * 100}%`,
    }));
  };

  return (
    <View style={styles.demoContainer}>
      <View style={styles.analyticsChart}>
        <View style={styles.barsContainer}>
          {[bar1Height, bar2Height, bar3Height, bar4Height, bar5Height].map((bar, i) => (
            <Animated.View
              key={i}
              style={[
                styles.bar,
                { backgroundColor: theme.tint },
                createBarStyle(bar),
              ]}
            />
          ))}
        </View>
        <View style={styles.analyticsLabel}>
          <Text style={[styles.analyticsLabelText, { color: theme.tabIconDefault }]}>Volume Trend</Text>
        </View>
      </View>
    </View>
  );
}

function CalendarDemo({ theme }: { theme: ThemeColors }) {
  const cellAnimations = useSharedValue<number[]>([0, 0, 0, 0, 0, 0, 0]);

  useEffect(() => {
    const newAnimations = Array(7).fill(0);
    for (let i = 0; i < 7; i++) {
      const startTime = 100 + i * 100;
      newAnimations[i] = withRepeat(
        withSequence(
          withDelay(startTime, withTiming(1, { duration: 300 })),
          withDelay(1100, withTiming(1, { duration: 0 })),
          withTiming(0, { duration: 0 })
        ),
        -1,
        false
      );
    }
    cellAnimations.value = newAnimations;
  }, [cellAnimations]);

  return (
    <View style={styles.demoContainer}>
      <View style={styles.calendarGrid}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const opacity = useSharedValue(cellAnimations.value[i] ?? 0);
          const cellOpacityStyle = useAnimatedStyle(() => ({
            opacity: opacity.value === undefined ? 0.3 : opacity.value > 0 ? 1 : 0.3,
          }));

          const intensity = [2, 3, 1, 3, 2, 0, 2][i];
          const colors = ['#f0f0f0', '#c8e6c9', '#66bb6a', '#2e7d32'];
          const bgColor = colors[Math.min(intensity, 3)];

          return (
            <Animated.View
              key={i}
              style={[
                styles.calendarCell,
                { backgroundColor: bgColor },
                cellOpacityStyle,
              ]}
            >
              <Text style={{ fontSize: 10, color: intensity === 0 ? theme.tabIconDefault : '#fff' }}>
                {i + 1}
              </Text>
            </Animated.View>
          );
        })}
      </View>
      <View style={styles.calendarLegend}>
        <Text style={[styles.calendarLegendText, { color: theme.tabIconDefault }]}>Mon-Sun Workouts</Text>
      </View>
    </View>
  );
}

function TemplateDemo({ theme }: { theme: ThemeColors }) {
  const saveButtonOpacity = useSharedValue(0);
  const saveButtonScale = useSharedValue(0.8);
  const templateScale = useSharedValue(0);
  
  useEffect(() => {
    saveButtonOpacity.value = withRepeat(
      withSequence(
        withDelay(300, withTiming(1, { duration: 400 })),
        withDelay(800, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
    
    saveButtonScale.value = withRepeat(
      withSequence(
        withDelay(300, withTiming(1, { duration: 400 })),
        withDelay(800, withTiming(1, { duration: 0 })),
        withTiming(0.8, { duration: 0 })
      ),
      -1,
      false
    );
    
    templateScale.value = withRepeat(
      withSequence(
        withDelay(1300, withTiming(1, { duration: 500 })),
        withDelay(400, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
  }, [saveButtonOpacity, saveButtonScale, templateScale]);

  const saveButtonStyle = useAnimatedStyle(() => ({
    opacity: saveButtonOpacity.value,
    transform: [{ scale: saveButtonScale.value }],
  }));

  const templateStyle = useAnimatedStyle(() => ({
    opacity: templateScale.value,
    transform: [{ scale: templateScale.value }],
  }));

  return (
    <View style={styles.demoContainer}>
      <View style={[styles.templateWorkoutCard, { backgroundColor: theme.textInputBackground }]}>
        <View style={styles.templateWorkoutHeader}>
          <Ionicons name="barbell" size={28} color={theme.tint} />
          <Text style={[styles.templateWorkoutTitle, { color: theme.text }]}>Push Day</Text>
        </View>
        <View style={styles.templateExerciseList}>
          <View style={styles.templateExercise}>
            <Ionicons name="fitness" size={16} color={theme.tabIconDefault} />
            <Text style={[styles.templateExerciseText, { color: theme.text }]}>Bench Press</Text>
          </View>
          <View style={styles.templateExercise}>
            <Ionicons name="fitness" size={16} color={theme.tabIconDefault} />
            <Text style={[styles.templateExerciseText, { color: theme.text }]}>Shoulder Press</Text>
          </View>
        </View>
        <Animated.View style={[styles.templateSaveButton, { backgroundColor: theme.tint }, saveButtonStyle]}>
          <Ionicons name="bookmark" size={20} color="#fff" />
          <Text style={styles.templateSaveText}>Save as Template</Text>
        </Animated.View>
      </View>
      
      <Animated.View style={[styles.templateCard, { backgroundColor: theme.textInputBackground }, templateStyle]}>
        <Ionicons name="bookmarks" size={24} color={theme.tint} />
        <Text style={[styles.templateCardTitle, { color: theme.text }]}>Push Day Template</Text>
        <Text style={[styles.templateCardSubtitle, { color: theme.tabIconDefault }]}>2 exercises • Ready to use</Text>
      </Animated.View>
    </View>
  );
}

function CustomExerciseDemo({ theme }: { theme: ThemeColors }) {
  const field1Opacity = useSharedValue(0);
  const field2Opacity = useSharedValue(0);
  const toggleOpacity = useSharedValue(0);
  const addButtonScale = useSharedValue(0.8);
  const exerciseCardScale = useSharedValue(0);

  useEffect(() => {
    field1Opacity.value = withRepeat(
      withSequence(
        withDelay(200, withTiming(1, { duration: 400 })),
        withDelay(1600, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );

    field2Opacity.value = withRepeat(
      withSequence(
        withDelay(500, withTiming(1, { duration: 400 })),
        withDelay(1300, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );

    toggleOpacity.value = withRepeat(
      withSequence(
        withDelay(800, withTiming(1, { duration: 400 })),
        withDelay(1000, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );

    addButtonScale.value = withRepeat(
      withSequence(
        withDelay(1100, withTiming(1, { duration: 400 })),
        withDelay(700, withTiming(1, { duration: 0 })),
        withTiming(0.8, { duration: 0 })
      ),
      -1,
      false
    );

    exerciseCardScale.value = withRepeat(
      withSequence(
        withDelay(1900, withTiming(1, { duration: 500 })),
        withDelay(400, withTiming(1, { duration: 0 })),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );
  }, [field1Opacity, field2Opacity, toggleOpacity, addButtonScale, exerciseCardScale]);

  const field1Style = useAnimatedStyle(() => ({ opacity: field1Opacity.value }));
  const field2Style = useAnimatedStyle(() => ({ opacity: field2Opacity.value }));
  const toggleStyle = useAnimatedStyle(() => ({ opacity: toggleOpacity.value }));
  const addButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: addButtonScale.value }],
  }));
  const exerciseCardStyle = useAnimatedStyle(() => ({
    opacity: exerciseCardScale.value,
    transform: [{ scale: exerciseCardScale.value }],
  }));

  return (
    <View style={styles.demoContainer}>
      <View style={[styles.customExerciseForm, { backgroundColor: theme.textInputBackground }]}>
        <Animated.View style={[styles.customInputField, { borderColor: theme.tint }, field1Style]}>
          <Text style={[styles.customInputText, { color: theme.text }]}>Cable Fly</Text>
        </Animated.View>
        
        <Animated.View style={[styles.customInputField, { borderColor: theme.tint }, field2Style]}>
          <Text style={[styles.customInputText, { color: theme.text }]}>Chest</Text>
        </Animated.View>

        <Animated.View style={[styles.customToggle, toggleStyle]}>
          <Text style={[styles.customToggleLabel, { color: theme.text }]}>Weight-based</Text>
          <View style={[styles.customSwitch, { backgroundColor: theme.tint }]}>
            <View style={styles.customSwitchThumb} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.customAddButton, { backgroundColor: theme.tint }, addButtonStyle]}>
          <Ionicons name="add-circle" size={20} color="#fff" />
          <Text style={styles.customAddButtonText}>Add Exercise</Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.customExerciseCard, { backgroundColor: theme.textInputBackground }, exerciseCardStyle]}>
        <Ionicons name="add-circle" size={24} color={theme.tint} />
        <Text style={[styles.customExerciseTitle, { color: theme.text }]}>Cable Fly</Text>
        <Text style={[styles.customExerciseSubtitle, { color: theme.tabIconDefault }]}>Custom • Chest</Text>
      </Animated.View>
    </View>
  );
}

function RecoveryDemo({ theme }: { theme: ThemeColors }) {
  const sleepValue = useSharedValue(0.7);
  const energyValue = useSharedValue(0.6);
  const sorenessValue = useSharedValue(0.5);

  useEffect(() => {
    sleepValue.value = withRepeat(
      withSequence(
        withDelay(100, withTiming(0.75, { duration: 800 })),
        withDelay(900, withTiming(0.7, { duration: 0 })),
        withTiming(0.4, { duration: 0 })
      ),
      -1,
      false
    );

    energyValue.value = withRepeat(
      withSequence(
        withDelay(300, withTiming(0.65, { duration: 800 })),
        withDelay(700, withTiming(0.6, { duration: 0 })),
        withTiming(0.3, { duration: 0 })
      ),
      -1,
      false
    );

    sorenessValue.value = withRepeat(
      withSequence(
        withDelay(500, withTiming(0.55, { duration: 800 })),
        withDelay(500, withTiming(0.5, { duration: 0 })),
        withTiming(0.2, { duration: 0 })
      ),
      -1,
      false
    );
  }, [sleepValue, energyValue, sorenessValue]);

  const sleepStyle = useAnimatedStyle(() => ({
    height: `${sleepValue.value * 100}%`,
  }));

  const energyStyle = useAnimatedStyle(() => ({
    height: `${energyValue.value * 100}%`,
  }));

  const sorenessStyle = useAnimatedStyle(() => ({
    height: `${sorenessValue.value * 100}%`,
  }));

  return (
    <View style={styles.demoContainer}>
      <View style={styles.recoveryChart}>
        <View style={styles.recoveryBar}>
          <Animated.View style={[styles.recoveryFill, { backgroundColor: '#2196F3' }, sleepStyle]} />
          <Text style={styles.recoveryLabel}>😴</Text>
        </View>
        <View style={styles.recoveryBar}>
          <Animated.View style={[styles.recoveryFill, { backgroundColor: '#4CAF50' }, energyStyle]} />
          <Text style={styles.recoveryLabel}>⚡</Text>
        </View>
        <View style={styles.recoveryBar}>
          <Animated.View style={[styles.recoveryFill, { backgroundColor: '#FF9800' }, sorenessStyle]} />
          <Text style={styles.recoveryLabel}>💪</Text>
        </View>
      </View>
      <Text style={[styles.recoveryTitle, { color: theme.tabIconDefault }]}>Sleep • Energy • Soreness</Text>
    </View>
  );
}

type WalkthroughModalProps = {
  visible: boolean;
  onComplete: () => void;
};

export function WalkthroughModal({ visible, onComplete }: WalkthroughModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  // Clamp index in case the steps list changes while state persists through HMR
  useEffect(() => {
    if (currentStep >= STEPS.length) {
      setCurrentStep(0);
    }
  }, [currentStep]);

  const step = STEPS[Math.min(currentStep, STEPS.length - 1)];

  const renderDemo = () => {
    switch (step.demo) {
      case 'swipe':
        return <SwipeDemo theme={theme} />;
      case 'chat':
        return <ChatDemo theme={theme} />;
      case 'bmi':
        return <BMIDemo theme={theme} />;
      case 'workout':
        return <WorkoutDemo theme={theme} />;
      case 'template':
        return <TemplateDemo theme={theme} />;
      case 'custom':
        return <CustomExerciseDemo theme={theme} />;
      case 'analytics':
        return <AnalyticsDemo theme={theme} />;
      case 'calendar':
        return <CalendarDemo theme={theme} />;
      case 'recovery':
        return <RecoveryDemo theme={theme} />;
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: theme.background }]}>
          <TouchableOpacity style={styles.skipButton} onPress={onComplete}>
            <Text style={[styles.skipText, { color: theme.tabIconDefault }]}>Skip</Text>
          </TouchableOpacity>

          <Animated.View
            key={currentStep}
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(200)}
            style={styles.content}
          >
            <View style={[styles.iconCircle, { backgroundColor: theme.tint + '20' }]}>
              <Ionicons name={step.icon} size={56} color={theme.tint} />
            </View>

            <Text style={[styles.title, { color: theme.text }]}>{step.title}</Text>
            <Text style={[styles.subtitle, { color: theme.text }]}>{step.subtitle}</Text>

            {renderDemo()}
          </Animated.View>

          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i === currentStep ? theme.tint : theme.tabIconDefault,
                    opacity: i === currentStep ? 1 : 0.3,
                  },
                ]}
              />
            ))}
          </View>

          <View style={styles.buttons}>
            {currentStep > 0 && (
              <CustomButton
                title="Back"
                onPress={() => setCurrentStep(currentStep - 1)}
                type="outline"
                style={styles.button}
              />
            )}
            <CustomButton
              title={currentStep === STEPS.length - 1 ? 'Get Started' : 'Next'}
              onPress={() => {
                if (currentStep === STEPS.length - 1) {
                  onComplete();
                } else {
                  setCurrentStep(currentStep + 1);
                }
              }}
              style={styles.button}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 450,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  skipButton: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 8,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    alignItems: 'center',
    minHeight: 400,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 32,
  },
  demoContainer: {
    width: '100%',
    minHeight: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  demoBox: {
    width: '80%',
    height: 60,
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 12,
  },
  swipeItem: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  deleteButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  swipeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  hintText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chatBubble: {
    padding: 12,
    borderRadius: 16,
    marginVertical: 6,
    maxWidth: '70%',
    alignSelf: 'flex-end',
  },
  chatText: {
    color: '#fff',
    fontSize: 14,
  },
  chatActionsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 12,
  },
  chatAction: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'flex-start',
    gap: 4,
  },
  chatActionGo: {
    backgroundColor: '#22c55e',
  },
  chatActionNo: {
    backgroundColor: '#ef4444',
  },
  chatActionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  chatActionSub: {
    color: '#fff',
    opacity: 0.8,
    fontSize: 12,
  },
  lineChartContainer: {
    width: '85%',
    height: 140,
    position: 'relative',
    paddingVertical: 10,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    opacity: 0.2,
  },
  svgContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 10,
    bottom: 10,
  },
  linePoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: -4,
    marginTop: -4,
  },
  connectingLine: {
    position: 'absolute',
    height: 2,
    transformOrigin: 'left center',
  },
  yAxisLabels: {
    position: 'absolute',
    left: -40,
    top: 10,
    bottom: 10,
    justifyContent: 'space-between',
  },
  axisLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  workoutBox: {
    width: 100,
    height: 100,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusIcon: {
    position: 'absolute',
    top: '50%',
    right: '20%',
  },
  analyticsChart: {
    width: '100%',
    height: 160,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    width: '100%',
    height: 120,
    paddingHorizontal: 8,
  },
  bar: {
    width: '15%',
    borderRadius: 4,
    minHeight: 20,
  },
  analyticsLabel: {
    marginTop: 12,
  },
  analyticsLabelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
    gap: 8,
    paddingHorizontal: 20,
  },
  calendarCell: {
    width: '12%',
    aspectRatio: 1,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarLegend: {
    marginTop: 16,
  },
  calendarLegendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recoveryChart: {
    width: '100%',
    height: 140,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  recoveryBar: {
    width: '20%',
    height: 120,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  recoveryFill: {
    width: '100%',
    borderRadius: 4,
  },
  recoveryLabel: {
    fontSize: 20,
  },
  recoveryTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
  },
  // BMI Stats
  bmiStatsContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 12,
  },
  bmiStatCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  bmiStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  bmiStatLabel: {
    fontSize: 12,
    opacity: 0.7,
  },
  bmiBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bmiBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  // Template Demo
  templateWorkoutCard: {
    width: '85%',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  templateWorkoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  templateWorkoutTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  templateExerciseList: {
    gap: 8,
    marginBottom: 16,
  },
  templateExercise: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  templateExerciseText: {
    fontSize: 14,
  },
  templateSaveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  templateSaveText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  templateCard: {
    width: '70%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  templateCardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  templateCardSubtitle: {
    fontSize: 12,
    opacity: 0.7,
  },
  // Custom Exercise Demo
  customExerciseForm: {
    width: '85%',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  customInputField: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
  },
  customInputText: {
    fontSize: 14,
  },
  customToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  customToggleLabel: {
    fontSize: 14,
  },
  customSwitch: {
    width: 48,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  customSwitchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignSelf: 'flex-end',
  },
  customAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  customAddButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  customExerciseCard: {
    width: '70%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  customExerciseTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  customExerciseSubtitle: {
    fontSize: 12,
    opacity: 0.7,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});
