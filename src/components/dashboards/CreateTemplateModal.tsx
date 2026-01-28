import React, { useState } from 'react';
import { Modal, View, StyleSheet, TextInput, Pressable, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/general/Themed';
import CustomButton from '@/components/general/CustomButton';
import { CustomAlert } from '@/components/general/CustomAlert';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import exercises from '@/data/exercises';
import { getAllCustomExercises } from '@/db/customExercises';
import { ExerciseWithSets } from '@/types/models';

type CreateTemplateModalProps = {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string, exercises: ExerciseWithSets[]) => Promise<void>;
};

export function CreateTemplateModal({ visible, onClose, onCreate }: CreateTemplateModalProps) {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];
  const [templateName, setTemplateName] = useState('');
  const [templateExercises, setTemplateExercises] = useState<ExerciseWithSets[]>([]);
  const [availableExercises, setAvailableExercises] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedSetCounts, setSelectedSetCounts] = useState<{ [key: string]: string }>({});
  const [alertState, setAlertState] = useState({ visible: false, title: '', message: '' });

  React.useEffect(() => {
    if (visible) {
      loadExercises();
    }
  }, [visible]);

  const loadExercises = async () => {
    try {
      const customExs = await getAllCustomExercises();
      const merged = [
        ...exercises.map(e => ({ name: e.name, muscle: e.muscle })),
        ...customExs.map(c => ({
          name: c.name,
          muscle: c.muscle,
          requiresWeight: c.requiresWeight === 1,
          usesTime: c.usesTime === 1,
        })),
      ];
      const sorted = merged.sort((a, b) => a.name.localeCompare(b.name));
      setAvailableExercises(sorted);
    } catch (error) {
      console.error('Failed to load exercises:', error);
    }
  };

  const handleAddExercise = (exerciseName: string) => {
    const sets = parseInt(selectedSetCounts[exerciseName] || '3') || 3;
    const exerciseId = `${exerciseName}-${Date.now()}`;
    
    const newExercise: ExerciseWithSets = {
      id: exerciseId,
      workoutId: 'template',
      name: exerciseName,
      sets: Array.from({ length: sets }, (_, i) => ({
        id: `set-${i + 1}`,
        exerciseId: exerciseId,
      })),
    };

    setTemplateExercises([...templateExercises, newExercise]);
    setSelectedSetCounts({ ...selectedSetCounts, [exerciseName]: '' });
    setSearch('');
  };

  const handleRemoveExercise = (id: string) => {
    setTemplateExercises(templateExercises.filter(e => e.id !== id));
  };

  const handleCreate = async () => {
    if (!templateName.trim() || templateExercises.length === 0) {
      setAlertState({ visible: true, title: 'Missing Information', message: 'Please enter a template name and add at least one exercise' });
      return;
    }

    try {
      await onCreate(templateName, templateExercises);
      setTemplateName('');
      setTemplateExercises([]);
      setSelectedSetCounts({});
      onClose();
    } catch (error) {
      console.error('Failed to create template:', error);
      setAlertState({ visible: true, title: 'Error', message: 'Failed to create template' });
    }
  };

  const filteredExercises = availableExercises.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  const isExerciseAdded = (name: string) => templateExercises.some(e => e.name === name);

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.tabIconDefault }]}>
          <Pressable onPress={onClose}>
            <Ionicons name="close" size={28} color={theme.tint} />
          </Pressable>
          <Text style={styles.title}>Create Template</Text>
          <View style={{ width: 28 }} />
        </View>

        <FlatList
          ListHeaderComponent={
            <>
              <Text style={[styles.label, { color: theme.text }]}>Template Name</Text>
              <TextInput
                style={[
                  styles.input,
                  { borderColor: theme.tint, color: theme.text, backgroundColor: theme.background },
                ]}
                placeholder="e.g., Upper Body Strength"
                placeholderTextColor={theme.tabIconDefault}
                value={templateName}
                onChangeText={setTemplateName}
              />

              <Text style={[styles.label, { color: theme.text, marginTop: 20 }]}>Selected Exercises</Text>

              {templateExercises.length > 0 ? (
                <View style={styles.exercisesList}>
                  {templateExercises.map((exercise) => (
                    <View key={exercise.id} style={[styles.exerciseItem, { borderColor: theme.tint }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.exerciseName, { color: theme.text }]}>
                          {exercise.name}
                        </Text>
                        <Text style={[styles.exerciseSets, { color: theme.tabIconDefault }]}>
                          {exercise.sets.length} sets
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleRemoveExercise(exercise.id)}
                        style={styles.removeButton}
                      >
                        <Ionicons name="close" size={20} color="crimson" />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={[styles.placeholder, { color: theme.tabIconDefault }]}>
                  No exercises added yet
                </Text>
              )}

              <Text style={[styles.label, { color: theme.text, marginTop: 20 }]}>Select Exercises</Text>
              <TextInput
                style={[
                  styles.searchInput,
                  { borderColor: theme.tint, color: theme.text, backgroundColor: theme.background },
                ]}
                placeholder="Search exercises..."
                placeholderTextColor={theme.tabIconDefault}
                value={search}
                onChangeText={setSearch}
              />
            </>
          }
          contentContainerStyle={styles.contentContainer}
          data={filteredExercises}
          keyExtractor={(item, index) => `${item.name}-${index}`}
          renderItem={({ item }) => {
              const isAdded = isExerciseAdded(item.name);
              return (
                <View
                  style={[
                    styles.exerciseOption,
                    {
                      backgroundColor: isAdded ? `${theme.tint}20` : 'transparent',
                      borderColor: isAdded ? theme.tint : theme.tabIconDefault,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.exerciseOptionText, { color: theme.text }]}>
                      {item.name}
                    </Text>
                    <Text style={[styles.muscleText, { color: theme.tabIconDefault }]}>
                      {item.muscle}
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.setsInput,
                      { borderColor: theme.tint, color: theme.text, backgroundColor: theme.background },
                    ]}
                    placeholder="3"
                    placeholderTextColor={theme.tabIconDefault}
                    value={selectedSetCounts[item.name] || ''}
                    onChangeText={(text) =>
                      setSelectedSetCounts({ ...selectedSetCounts, [item.name]: text })
                    }
                    keyboardType="number-pad"
                    maxLength={1}
                  />
                  <Pressable
                    onPress={() => handleAddExercise(item.name)}
                    disabled={isAdded}
                    style={[
                      styles.addButton,
                      {
                        backgroundColor: isAdded ? theme.tabIconDefault : theme.tint,
                        opacity: isAdded ? 0.5 : 1,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isAdded ? 'checkmark' : 'add'}
                      size={20}
                      color="#fff"
                    />
                  </Pressable>
                </View>
              );
            }}
          />

        <View style={[styles.footer, { borderTopColor: theme.tabIconDefault }]}>
          <CustomButton
            title="Cancel"
            onPress={onClose}
            type="outline"
            style={{ flex: 1 }}
          />
          <CustomButton
            title="Create Template"
            onPress={handleCreate}
            style={{ flex: 1, marginLeft: 8 }}
          />
        </View>
      </View>

      <CustomAlert
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        type="error"
        onConfirm={() => setAlertState({ visible: false, title: '', message: '' })}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 12,
  },
  placeholder: {
    fontSize: 14,
    marginVertical: 12,
    fontStyle: 'italic',
  },
  exercisesList: {
    gap: 8,
    marginVertical: 12,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '500',
  },
  exerciseSets: {
    fontSize: 12,
    marginTop: 4,
  },
  removeButton: {
    padding: 8,
  },
  exerciseOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    borderRadius: 6,
    borderWidth: 1,
    gap: 8,
  },
  exerciseOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  muscleText: {
    fontSize: 12,
    marginTop: 4,
  },
  setsInput: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
    width: 45,
    textAlign: 'center',
  },
  addButton: {
    padding: 8,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
});
