import React, { useEffect, useState } from 'react';
import { View, Text } from '@/components/general/Themed';
import { StyleSheet } from 'react-native';
import { ScrollView } from 'react-native';
import Card from '@/components/general/Card';
import CustomButton from '@/components/general/CustomButton';
import { CustomAlert } from '@/components/general/CustomAlert';
import {
  getAllWorkoutTemplates,
  deleteWorkoutTemplate,
  parseTemplateExercises,
  WorkoutTemplate,
  TemplateExercise,
} from '@/db/workoutTemplates';

interface TemplateWithParsed extends WorkoutTemplate {
  exercises: TemplateExercise[];
}

export function WorkoutTemplates() {
  const [templates, setTemplates] = useState<TemplateWithParsed[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'info' | 'error' | 'success'>('info');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const allTemplates = await getAllWorkoutTemplates();
      const withParsed: TemplateWithParsed[] = allTemplates.map((template) => ({
        ...template,
        exercises: parseTemplateExercises(template.exercises_json),
      }));
      setTemplates(withParsed);
    } catch (error) {
      console.error('Failed to load templates:', error);
      setAlertTitle('Error');
      setAlertMessage('Failed to load templates');
      setAlertType('error');
      setAlertVisible(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTemplate = (templateId: string, templateName: string) => {
    setDeleteId(templateId);
    setAlertTitle('Delete Template?');
    setAlertMessage(`Are you sure you want to delete "${templateName}"?`);
    setAlertType('error');
    setAlertVisible(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteWorkoutTemplate(deleteId);
      setTemplates(templates.filter((t) => t.id !== deleteId));
      setAlertVisible(false);
      setDeleteId(null);
    } catch (error) {
      console.error('Failed to delete template:', error);
      setAlertTitle('Error');
      setAlertMessage('Failed to delete template');
      setAlertType('error');
      setAlertVisible(true);
    }
  };

  const handleLoadTemplate = (template: TemplateWithParsed) => {
    setAlertTitle('Load Template');
    setAlertMessage(`Load "${template.name}" to start a new workout?`);
    setAlertType('info');
    setAlertVisible(true);
  };

  if (loading) {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Workout Templates</Text>

      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        confirmText={deleteId ? 'Delete' : 'OK'}
        cancelText={deleteId ? 'Cancel' : undefined}
        onConfirm={() => {
          if (deleteId) {
            confirmDelete();
          } else {
            setAlertVisible(false);
          }
        }}
        onCancel={() => {
          setAlertVisible(false);
          setDeleteId(null);
        }}
      />

      {templates.length > 0 ? (
        <View style={styles.listContainer}>
          {templates.map((template) => (
            <Card key={template.id} title={template.name} style={styles.templateCard}>
              <View style={styles.exerciseList}>
                {template.exercises.slice(0, 3).map((exercise, index) => (
                  <View key={index} style={styles.exerciseItem}>
                    <Text style={styles.exerciseName}>
                      • {exercise.name} ({exercise.targetSets} sets)
                    </Text>
                  </View>
                ))}
                {template.exercises.length > 3 && (
                  <Text style={styles.moreExercises}>
                    +{template.exercises.length - 3} more
                  </Text>
                )}
              </View>

              <View style={styles.templateFooter}>
                <Text style={styles.createdDate}>
                  Created {new Date(template.created_at).toLocaleDateString()}
                </Text>
              </View>

              <View style={styles.actionButtons}>
                <CustomButton
                  title="Load"
                  onPress={() => handleLoadTemplate(template)}
                  style={styles.loadButton}
                />
                <CustomButton
                  title="Delete"
                  onPress={() => handleDeleteTemplate(template.id, template.name)}
                  style={styles.deleteButton}
                />
              </View>
            </Card>
          ))}
        </View>
      ) : (
        <Card title="Workout Templates" style={styles.emptyCard}>
          <Text style={styles.emptyText}>No templates yet</Text>
          <Text style={styles.emptySubText}>
            Save your workout as a template to quickly start similar workouts
          </Text>
        </Card>
      )}

      <Card title="Tip" style={styles.infoCard}>
        <Text style={styles.infoText}>
          You can save your current workout as a template from the workout logger
        </Text>
      </Card>

      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  listContainer: {
    marginBottom: 20,
    gap: 12,
  },
  templateCard: {
    marginBottom: 0,
  },
  exerciseList: {
    marginVertical: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  exerciseItem: {
    paddingVertical: 4,
  },
  exerciseName: {
    fontSize: 12,
    opacity: 0.8,
  },
  moreExercises: {
    fontSize: 11,
    color: '#0A4F06',
    fontWeight: '600',
    marginTop: 4,
  },
  templateFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  createdDate: {
    fontSize: 11,
    opacity: 0.6,
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  loadButton: {
    flex: 1,
    backgroundColor: '#0A4F06',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#ff4444',
  },
  emptyCard: {
    paddingVertical: 40,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptySubText: {
    fontSize: 12,
    opacity: 0.6,
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: 'rgba(10, 79, 6, 0.08)',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0A4F06',
    marginBottom: 20,
  },
  infoText: {
    fontSize: 12,
    opacity: 0.7,
  },
  loadingText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 40,
  },
  spacer: {
    height: 40,
  },
});
