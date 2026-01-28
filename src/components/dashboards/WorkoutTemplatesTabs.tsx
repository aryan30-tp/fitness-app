import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import Card from '@/components/general/Card';
import CustomButton from '@/components/general/CustomButton';
import { CreateTemplateModal } from '@/components/dashboards/CreateTemplateModal';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useHapticPress } from '@/hooks/useHapticPress';
import Colors from '@/constants/Colors';
import { useWorkouts } from '@/store';
import { WorkoutTemplate } from '@/db/workoutTemplates';
import { CustomExerciseManager } from '@/components/dashboards/CustomExerciseManager';

type Tab = 'home' | 'templates' | 'custom';

type WorkoutTemplatesTabsProps = {
  homeContent: React.ReactNode;
};

export default function WorkoutTemplatesTabs({ homeContent }: WorkoutTemplatesTabsProps) {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [loading, setLoading] = useState(false);
  const [showCreateTemplate, setShowCreateTemplate] = useState(false);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];
  
  const templates = useWorkouts((state) => state.templates);
  const loadTemplates = useWorkouts((state) => state.loadTemplates);
  const startWorkoutFromTemplate = useWorkouts((state) => state.startWorkoutFromTemplate);
  const saveWorkoutTemplate = useWorkouts((state) => state.saveWorkoutTemplate);
  const deleteTemplate = useWorkouts((state) => state.deleteTemplate);

  const handleTabHome = useHapticPress(() => setActiveTab('home'));
  const handleTabTemplates = useHapticPress(() => setActiveTab('templates'));
  const handleTabCustom = useHapticPress(() => setActiveTab('custom'));
  const deleteAllTemplates = useWorkouts((state) => state.deleteAllTemplates);
  const [deleteAllConfirm, setDeleteAllConfirm] = useState(false);

  useEffect(() => {
    if (activeTab === 'templates') {
      loadTemplates();
    }
  }, [activeTab]);

  // Refresh templates whenever the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (activeTab === 'templates') {
        loadTemplates();
      }
    }, [activeTab, loadTemplates])
  );

  const handleDeleteAllTemplates = async () => {
    try {
      await deleteAllTemplates();
      setDeleteAllConfirm(false);
    } catch (error) {
      console.error('Failed to delete all templates:', error);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    try {
      await deleteTemplate(id);
    } catch (error) {
      console.error('Failed to delete template:', error);
    }
  };

  const handleStartTemplate = async (template: WorkoutTemplate) => {
    try {
      await startWorkoutFromTemplate(template.exercisesJson);
      router.push('/workout/current');
    } catch (error) {
      console.error('Failed to start workout from template:', error);
    }
  };

  const handleCreateTemplate = async (name: string, exercises: any[]) => {
    try {
      await saveWorkoutTemplate(name, exercises);
    } catch (error) {
      console.error('Failed to create template:', error);
      throw error;
    }
  };

  const renderRightActions = (templateId: string) => (
    <CustomButton
      onPress={() => handleDeleteTemplate(templateId)}
      title="Delete"
      type="link"
      style={{ width: 'auto', padding: 10, paddingHorizontal: 15 }}
      color="crimson"
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Tab Navigation */}
      <View style={[styles.tabBar, { borderBottomColor: theme.tabIconDefault }]}>
        <Pressable
          onPress={handleTabHome}
          style={[
            styles.tab,
            activeTab === 'home' && { borderBottomColor: theme.tint, borderBottomWidth: 3 }
          ]}
        >
          <Ionicons 
            name="home" 
            size={20} 
            color={activeTab === 'home' ? theme.tint : theme.tabIconDefault}
          />
          <Text 
            style={[
              styles.tabLabel,
              { color: activeTab === 'home' ? theme.tint : theme.tabIconDefault }
            ]}
          >
            Home
          </Text>
        </Pressable>

        <Pressable
          onPress={handleTabTemplates}
          style={[
            styles.tab,
            activeTab === 'templates' && { borderBottomColor: theme.tint, borderBottomWidth: 3 }
          ]}
        >
          <Ionicons 
            name="list" 
            size={20} 
            color={activeTab === 'templates' ? theme.tint : theme.tabIconDefault}
          />
          <Text 
            style={[
              styles.tabLabel,
              { color: activeTab === 'templates' ? theme.tint : theme.tabIconDefault }
            ]}
          >
            Templates
          </Text>
        </Pressable>

        <Pressable
          onPress={handleTabCustom}
          style={[
            styles.tab,
            activeTab === 'custom' && { borderBottomColor: theme.tint, borderBottomWidth: 3 }
          ]}
        >
          <Ionicons 
            name="add-circle" 
            size={20} 
            color={activeTab === 'custom' ? theme.tint : theme.tabIconDefault}
          />
          <Text 
            style={[
              styles.tabLabel,
              { color: activeTab === 'custom' ? theme.tint : theme.tabIconDefault }
            ]}
          >
            Custom
          </Text>
        </Pressable>
      </View>

      {/* Tab Content */}
      <View style={[styles.content, { backgroundColor: theme.background }]}>
        {activeTab === 'home' && homeContent}

        {activeTab === 'templates' && (
          <ScrollView contentContainerStyle={styles.templatesList}>
            <View style={styles.templateHeader}>
              <CustomButton
                title="+ New Template"
                onPress={() => setShowCreateTemplate(true)}
                style={{ flex: 1 }}
              />
              {templates.length > 0 && (
                <CustomButton
                  title="Delete All"
                  onPress={() => setDeleteAllConfirm(true)}
                  type="outline"
                  color="crimson"
                  style={{ flex: 1, marginLeft: 8 }}
                />
              )}
            </View>
            {templates.length === 0 ? (
              <View>
                <Animated.View entering={FadeIn} style={styles.emptyState}>
                  <View style={[styles.emptyIconCircle, { backgroundColor: theme.tint + '15' }]}>
                    <Ionicons 
                      name="library" 
                      size={64} 
                      color={theme.tint}
                    />
                  </View>
                  <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    Your Workout Library Awaits
                  </Text>
                  <Text style={[styles.emptySubtext, { color: theme.tabIconDefault }]}>
                    Save completed workouts as templates to quickly recreate your favorite routines
                  </Text>
                  <CustomButton
                    title="Create Your First Template"
                    onPress={() => setShowCreateTemplate(true)}
                    style={{ marginTop: 24, alignSelf: 'center' }}
                  />
                </Animated.View>
              </View>
            ) : (
              <FlatList
                scrollEnabled={false}
                data={templates}
                contentContainerStyle={{ gap: 10 }}
                renderItem={({ item, index }) => (
                  <View>
                    <Animated.View entering={SlideInUp.delay(index * 50).duration(600)}>
                      <Swipeable renderRightActions={() => renderRightActions(item.id)}>
                        <Card 
                          title={item.name}
                          style={{ gap: 8 }}
                        >
                          <View style={styles.row}>
                            <Text style={[styles.label, { color: theme.text }]}>Exercise</Text>
                            <Text style={[styles.label, { color: theme.text }]}>Sets</Text>
                          </View>

                          {item.exercisesJson.map((exercise, idx) => (
                            <View key={`${exercise.name}-${idx}`} style={styles.row}>
                              <Text style={{ color: theme.tabIconDefault }}>
                                {exercise.name}
                              </Text>
                              <Text style={{ color: theme.tabIconDefault }}>
                                {exercise.sets.length} sets
                              </Text>
                            </View>
                          ))}

                          <CustomButton
                            title="Start Template"
                            onPress={() => handleStartTemplate(item)}
                            style={{ marginTop: 8 }}
                          />
                        </Card>
                      </Swipeable>
                    </Animated.View>
                  </View>
                )}
                keyExtractor={item => item.id}
              />
            )}
          </ScrollView>
        )}

        {activeTab === 'custom' && (
          <CustomExerciseManager colorScheme={colorScheme} />
        )}
      </View>

      <CreateTemplateModal
        visible={showCreateTemplate}
        onClose={() => setShowCreateTemplate(false)}
        onCreate={handleCreateTemplate}
      />

      {deleteAllConfirm && (
        <Pressable
          style={styles.confirmOverlay}
          onPress={() => setDeleteAllConfirm(false)}
        >
          <View style={[styles.confirmDialog, { backgroundColor: theme.background, borderColor: theme.tabIconDefault }]}>
            <Text style={[styles.confirmTitle, { color: theme.text }]}>Delete All Templates?</Text>
            <Text style={[styles.confirmMessage, { color: theme.tabIconDefault }]}>
              This will permanently remove all saved templates. This action cannot be undone.
            </Text>
            <View style={styles.confirmButtons}>
              <CustomButton
                title="Cancel"
                onPress={() => setDeleteAllConfirm(false)}
                type="outline"
                style={{ flex: 1 }}
              />
              <CustomButton
                title="Delete All"
                onPress={handleDeleteAllTemplates}
                color="crimson"
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  templatesList: {
    gap: 10,
    padding: 10,
    paddingBottom: 20,
  },
  templateHeader: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyIconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontWeight: 'bold',
  },
  confirmOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmDialog: {
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    maxWidth: 320,
    gap: 16,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  confirmMessage: {
    fontSize: 14,
    lineHeight: 20,
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
});
