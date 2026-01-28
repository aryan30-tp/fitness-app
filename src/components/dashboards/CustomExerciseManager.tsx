import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';

import Card from '@/components/general/Card';
import CustomButton from '@/components/general/CustomButton';
import { Text, View } from '@/components/general/Themed';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import Colors from '@/constants/Colors';
import { useWorkouts } from '@/store';
import { getAllCustomExercises, saveCustomExercise, CustomExercise } from '@/db/customExercises';
import { CustomAlert, CustomAlertType } from '@/components/general/CustomAlert';

type CustomExerciseManagerProps = {
  colorScheme: 'light' | 'dark';
};

export function CustomExerciseManager({ colorScheme }: CustomExerciseManagerProps) {
  const theme = Colors[colorScheme];
  const [showForm, setShowForm] = useState(false);
  const [customExercises, setCustomExercises] = useState<CustomExercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ visible: boolean; title: string; message: string; type: CustomAlertType }>({ 
    visible: false, 
    title: '', 
    message: '', 
    type: 'info'
  });

  // Form state
  const [exerciseName, setExerciseName] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState('');
  const [requiresWeight, setRequiresWeight] = useState(false);
  const [usesTime, setUsesTime] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadCustomExercises = async () => {
    try {
      setLoading(true);
      const exercises = await getAllCustomExercises();
      setCustomExercises(exercises);
    } catch (error) {
      console.error('Failed to load custom exercises:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomExercises();
  }, []);

  const handleSaveExercise = async () => {
    if (!exerciseName.trim()) {
      setAlert({
        visible: true,
        title: 'Name Required',
        message: 'Please enter an exercise name',
        type: 'error',
      });
      return;
    }

    if (!selectedMuscle.trim()) {
      setAlert({
        visible: true,
        title: 'Muscle Group Required',
        message: 'Please select a muscle group',
        type: 'error',
      });
      return;
    }

    try {
      setSaving(true);

      // Save directly to database with the selected options
      await saveCustomExercise(
        Date.now().toString() + Math.random().toString(), // Generate unique ID
        exerciseName.trim(),
        selectedMuscle.trim(),
        requiresWeight,
        usesTime
      );

      setAlert({
        visible: true,
        title: 'Exercise Created',
        message: `"${exerciseName}" added to your custom exercises`,
        type: 'success',
      });

      // Reset form
      setTimeout(() => {
        setExerciseName('');
        setSelectedMuscle('');
        setRequiresWeight(false);
        setUsesTime(false);
        setShowForm(false);
        loadCustomExercises();
      }, 1000);
    } catch (error) {
      console.error('Failed to save exercise:', error);
      setAlert({
        visible: true,
        title: 'Error',
        message: 'Failed to create exercise. Please try again.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const muscleGroups = [
    'Chest',
    'Back',
    'Shoulders',
    'Biceps',
    'Triceps',
    'Forearms',
    'Abs',
    'Obliques',
    'Lower Back',
    'Quadriceps',
    'Hamstrings',
    'Glutes',
    'Calves',
    'Full Body',
  ];

  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>
        {!showForm ? (
          <>
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.text }]}>Custom Exercises</Text>
              <Text style={[styles.subtitle, { color: theme.tabIconDefault }]}>
                Create exercises tailored to your workout
              </Text>
            </View>

            {/* Add Button */}
            <CustomButton
              title="+ Create New Exercise"
              onPress={() => setShowForm(true)}
              style={{ marginBottom: 16 }}
            />

            {/* Custom Exercises List */}
            {loading ? (
              <ActivityIndicator color={theme.tint} size="large" style={{ marginTop: 20 }} />
            ) : customExercises.length === 0 ? (
              <View>
                <View>
                  <Animated.View entering={FadeIn} style={[styles.emptyState, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.1)' : 'rgba(10, 79, 6, 0.1)' }]}>
                    <Ionicons name="add-circle-outline" size={48} color={theme.tint} style={{ marginBottom: 12 }} />
                    <Text style={[styles.emptyText, { color: theme.text }]}>No custom exercises yet</Text>
                    <Text style={[styles.emptySubtext, { color: theme.tabIconDefault }]}>
                      Tap above to create your first custom exercise
                    </Text>
                  </Animated.View>
                </View>
              </View>
            ) : (
              <View>
                <FlatList
                  scrollEnabled={false}
                  data={customExercises}
                  contentContainerStyle={{ gap: 10 }}
                  renderItem={({ item, index }) => (
                    <View>
                      <Animated.View entering={SlideInUp.delay(index * 50).duration(600)}>
                        <Card
                          title={item.name}
                          style={{ gap: 8 }}
                        >
                          <View style={styles.exerciseDetails}>
                            <View style={[styles.badge, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.2)' : 'rgba(10, 79, 6, 0.2)' }]}>
                              <Ionicons name="body" size={14} color={theme.tint} />
                              <Text style={[styles.badgeText, { color: theme.tint }]}>
                                {item.muscle}
                              </Text>
                            </View>
                            {item.requiresWeight ? (
                              <View style={[styles.badge, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.2)' : 'rgba(10, 79, 6, 0.2)' }]}>
                                <Ionicons name="barbell" size={14} color={theme.tint} />
                                <Text style={[styles.badgeText, { color: theme.tint }]}>Weight</Text>
                              </View>
                            ) : null}
                            {item.usesTime ? (
                              <View style={[styles.badge, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.2)' : 'rgba(10, 79, 6, 0.2)' }]}>
                                <Ionicons name="timer" size={14} color={theme.tint} />
                                <Text style={[styles.badgeText, { color: theme.tint }]}>Time</Text>
                              </View>
                            ) : null}
                          </View>
                        </Card>
                      </Animated.View>
                    </View>
                  )}
                  keyExtractor={(item) => item.id}
                />
              </View>
            )}
          </>
        ) : (
          <>
            {/* Create Form */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.text }]}>Create Custom Exercise</Text>
              <Text style={[styles.subtitle, { color: theme.tabIconDefault }]}>
                Define your exercise parameters
              </Text>
            </View>

            {/* Exercise Name */}
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Exercise Name *</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    color: theme.text,
                    borderColor: theme.tabIconDefault,
                  },
                ]}
                placeholder="e.g., Machine Leg Press"
                placeholderTextColor={theme.tabIconDefault}
                value={exerciseName}
                onChangeText={setExerciseName}
                maxLength={50}
              />
            </View>

            {/* Muscle Group */}
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Muscle Group *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.muscleScroll}>
                {muscleGroups.map((muscle) => (
                  <Pressable
                    key={muscle}
                    onPress={() => setSelectedMuscle(muscle)}
                    style={[
                      styles.muscleButton,
                      {
                        backgroundColor: selectedMuscle === muscle ? theme.tint : colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                      },
                    ]}
                  >
                    <View>
                      <Text
                        style={[
                          styles.muscleButtonText,
                          { color: selectedMuscle === muscle ? '#fff' : theme.text },
                        ]}
                      >
                        {muscle}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Exercise Type */}
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Exercise Type</Text>
              <View style={styles.checkboxContainer}>
                <Pressable
                  onPress={() => setRequiresWeight(!requiresWeight)}
                  style={styles.checkboxRow}
                >
                  <View>
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: requiresWeight ? theme.tint : 'transparent',
                          borderColor: theme.tint,
                        },
                      ]}>
                      {requiresWeight ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
                    </View>
                    <Text style={[styles.checkboxLabel, { color: theme.text }]}>
                      Requires weight/resistance
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => setUsesTime(!usesTime)}
                  style={styles.checkboxRow}
                >
                  <View>
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: usesTime ? theme.tint : 'transparent',
                          borderColor: theme.tint,
                        },
                      ]}>
                      {usesTime ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
                    </View>
                    <Text style={[styles.checkboxLabel, { color: theme.text }]}>
                      Time-based (seconds/minutes)
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonGroup}>
              <CustomButton
                title="Cancel"
                onPress={() => {
                  setShowForm(false);
                  setExerciseName('');
                  setSelectedMuscle('');
                  setRequiresWeight(false);
                  setUsesTime(false);
                }}
                type="link"
                style={{ flex: 1 }}
              />
              <View style={{ width: 12 }} />
              <Pressable
                onPress={handleSaveExercise}
                disabled={saving || !exerciseName.trim() || !selectedMuscle.trim()}
                style={[
                  styles.saveButton,
                  {
                    backgroundColor: (saving || !exerciseName.trim() || !selectedMuscle.trim())
                      ? theme.tabIconDefault
                      : theme.tint,
                    opacity: (saving || !exerciseName.trim() || !selectedMuscle.trim()) ? 0.5 : 1,
                  },
                ]}
              >
                <View>
                  {saving ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.saveButtonText}>Create Exercise</Text>
                  )}
                </View>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      <CustomAlert
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onCancel={() => setAlert({ ...alert, visible: false })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    paddingBottom: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  emptyState: {
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 13,
    textAlign: 'center',
  },
  exerciseDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  muscleScroll: {
    marginHorizontal: -12,
    paddingHorizontal: 12,
  },
  muscleButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  muscleButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },
  checkboxContainer: {
    gap: 12,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxLabel: {
    fontSize: 14,
    flex: 1,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
