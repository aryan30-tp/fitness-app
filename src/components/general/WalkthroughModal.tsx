import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { View, Text } from './Themed';
import CustomButton from './CustomButton';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import Colors from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type WalkthroughStep = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  highlight: string;
};

const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    icon: 'hand-left',
    title: 'Welcome to FitYou!',
    description: 'Your personal fitness companion. Track workouts, get AI-powered suggestions, and monitor your progress.',
    highlight: 'Let\'s explore the key features',
  },
  {
    icon: 'swap-horizontal',
    title: 'Swipe Gestures',
    description: 'Many items support swipe actions! Swipe left on workouts and exercises to reveal the delete button.',
    highlight: 'Try swiping on workout items',
  },
  {
    icon: 'chatbubble-ellipses',
    title: 'AI Chatbot',
    description: 'Get personalized workout suggestions, nutrition advice, and fitness tips from our AI-powered chatbot.',
    highlight: 'Ask anything fitness-related',
  },
  {
    icon: 'stats-chart',
    title: 'BMI Tracking',
    description: 'Monitor your Body Mass Index over time. Update your weight weekly and see your progress visualized.',
    highlight: 'Track your health journey',
  },
  {
    icon: 'barbell',
    title: 'Workout Logging',
    description: 'Start a workout, add exercises, log sets with weight and reps. Your progress is automatically saved.',
    highlight: 'Build strength consistently',
  },
];

type WalkthroughModalProps = {
  visible: boolean;
  onComplete: () => void;
};

export function WalkthroughModal({ visible, onComplete }: WalkthroughModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const handleNext = () => {
    if (currentStep < WALKTHROUGH_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = WALKTHROUGH_STEPS[currentStep];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: theme.background }]}>
          {/* Skip button */}
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={[styles.skipText, { color: theme.tabIconDefault }]}>Skip</Text>
          </TouchableOpacity>

          {/* Content */}
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              key={currentStep}
              entering={FadeIn.duration(300)}
              exiting={FadeOut.duration(200)}
              style={styles.stepContainer}
            >
              {/* Icon */}
              <View
                style={[
                  styles.iconCircle,
                  {
                    backgroundColor:
                      colorScheme === 'dark'
                        ? 'rgba(255, 107, 53, 0.15)'
                        : 'rgba(10, 79, 6, 0.15)',
                  },
                ]}
              >
                <Ionicons name={step.icon} size={64} color={theme.tint} />
              </View>

              {/* Title */}
              <Text style={[styles.title, { color: theme.text }]}>{step.title}</Text>

              {/* Description */}
              <Text style={[styles.description, { color: theme.text }]}>
                {step.description}
              </Text>

              {/* Highlight box */}
              <View
                style={[
                  styles.highlightBox,
                  {
                    backgroundColor:
                      colorScheme === 'dark'
                        ? 'rgba(255, 107, 53, 0.1)'
                        : 'rgba(10, 79, 6, 0.1)',
                    borderColor: theme.tint,
                  },
                ]}
              >
                <Ionicons name="bulb" size={20} color={theme.tint} />
                <Text style={[styles.highlightText, { color: theme.tint }]}>
                  {step.highlight}
                </Text>
              </View>
            </Animated.View>
          </ScrollView>

          {/* Progress dots */}
          <View style={styles.dotsContainer}>
            {WALKTHROUGH_STEPS.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      index === currentStep ? theme.tint : theme.tabIconDefault,
                    opacity: index === currentStep ? 1 : 0.3,
                  },
                ]}
              />
            ))}
          </View>

          {/* Navigation buttons */}
          <View style={styles.buttonContainer}>
            {currentStep > 0 && (
              <CustomButton
                title="Previous"
                onPress={handlePrevious}
                type="outline"
                style={styles.button}
              />
            )}
            <CustomButton
              title={currentStep === WALKTHROUGH_STEPS.length - 1 ? 'Get Started' : 'Next'}
              onPress={handleNext}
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
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 500,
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
  },
  skipText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  stepContainer: {
    alignItems: 'center',
    width: '100%',
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.8,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  highlightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginTop: 8,
  },
  highlightText: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  dotsContainer: {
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
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
  },
});
