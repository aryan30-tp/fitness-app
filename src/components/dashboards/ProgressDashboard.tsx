import React, { useEffect, useState } from 'react';
import { View, Text } from '@/components/general/Themed';
import { StyleSheet, ScrollView, Pressable } from 'react-native';
import { LineChart } from './LineChart';
import Card from '@/components/general/Card';
import { getAllPersonalRecords, PersonalRecord } from '@/db/personalRecords';
import { WorkoutWithExercises } from '@/types/models';
import { useWorkouts } from '@/store';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

interface StatCard {
  label: string;
  value: string;
  subLabel?: string;
}

export function ProgressDashboard() {
  const workouts = useWorkouts((state) => state.workouts);
  const [stats, setStats] = useState<StatCard[]>([]);
  const [personalRecords, setPersonalRecords] = useState<PersonalRecord[]>([]);
  const [volumeData, setVolumeData] = useState<{ label: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedPRs, setExpandedPRs] = useState(false);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  useEffect(() => {
    loadDashboardData();
  }, [workouts]);

  const loadDashboardData = async () => {
    try {
      const allPRs = await getAllPersonalRecords();

      // Calculate stats from actual workouts
      const totalWorkouts = workouts.length;
      const thisWeekWorkouts = calculateThisWeekWorkouts(workouts);
      const totalVolume = calculateTotalVolume(workouts);

      setStats([
        { label: 'Total Workouts', value: totalWorkouts.toString() },
        { label: 'This Week', value: thisWeekWorkouts.toString() },
        { label: 'Total Volume', value: formatVolume(totalVolume) },
        { label: 'Personal Records', value: allPRs.length.toString() },
      ]);

      setPersonalRecords(allPRs);

      // Calculate volume trend for last 7 days
      const trend = calculateVolumeTrend(workouts);
      setVolumeData(trend);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateThisWeekWorkouts = (workouts: WorkoutWithExercises[]): number => {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return workouts.filter((w) => {
      const workoutDate = new Date(w.createdAt);
      return workoutDate >= sevenDaysAgo;
    }).length;
  };

  const calculateTotalVolume = (workouts: WorkoutWithExercises[]): number => {
    let total = 0;
    for (const workout of workouts) {
      if (workout.exercises && Array.isArray(workout.exercises)) {
        for (const exercise of workout.exercises) {
          if (exercise.sets && Array.isArray(exercise.sets)) {
            for (const set of exercise.sets) {
              const weight = parseFloat(String(set.weight ?? 0)) || 0;
              const reps = parseFloat(String(set.reps ?? 0)) || 0;
              total += weight * reps;
            }
          }
        }
      }
    }
    return total;
  };

  const calculateVolumeTrend = (
    workouts: WorkoutWithExercises[]
  ): { label: string; value: number }[] => {
    const dailyVolume: { [key: string]: number } = {};
    const now = new Date();

    // Initialize last 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      dailyVolume[dateStr] = 0;
    }

    // Add volume from actual workouts
    workouts.forEach((workout) => {
      const workoutDate = new Date(workout.createdAt);
      const dateStr = workoutDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      if (dateStr in dailyVolume) {
        let workoutVolume = 0;
        if (workout.exercises && Array.isArray(workout.exercises)) {
          workout.exercises.forEach((exercise) => {
            if (exercise.sets && Array.isArray(exercise.sets)) {
              exercise.sets.forEach((set) => {
                const weight = parseFloat(String(set.weight ?? 0)) || 0;
                const reps = parseFloat(String(set.reps ?? 0)) || 0;
                workoutVolume += weight * reps;
              });
            }
          });
        }
        dailyVolume[dateStr] += workoutVolume;
      }
    });

    return Object.entries(dailyVolume)
      .reverse()
      .map(([label, value]) => ({ label, value }));
  };

  const formatVolume = (volume: number): string => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    }
    if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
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
      <Text style={styles.title}>Progress Dashboard</Text>

      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <Card key={index} title={stat.label} style={styles.statCard}>
            <Text style={styles.statValue}>{stat.value}</Text>
            {stat.subLabel ? <Text style={styles.statSubLabel}>{stat.subLabel}</Text> : null}
          </Card>
        ))}
      </View>

      {/* Volume Trend Chart */}
      {volumeData.length > 0 && (
        <Card title="7-Day Volume Trend" style={styles.chartCard}>
          <LineChart
            data={volumeData}
            height={250}
            color="#0A4F06"
          />
        </Card>
      )}

      {/* Personal Records Section */}
      {personalRecords.length > 0 ? (
        <Card title="Personal Records" style={styles.prCard}>
          {personalRecords.slice(0, expandedPRs ? personalRecords.length : 5).map((pr, index) => (
            <View key={index} style={styles.prItem}>
              <View>
                <Text style={styles.exerciseName}>{pr.exercise_name}</Text>
                <Text style={styles.prDetails}>
                  {pr.max_weight}lbs × {pr.max_reps} reps
                </Text>
              </View>
              <Text style={styles.prDate}>
                {new Date(pr.recorded_date).toLocaleDateString()}
              </Text>
            </View>
          ))}
          {personalRecords.length > 5 && (
            <Pressable
              onPress={() => setExpandedPRs(!expandedPRs)}
              style={styles.expandButton}
            >
              <Text style={[styles.moreText, { color: theme.tint }]}>
                {expandedPRs ? '−' : '+'} {expandedPRs ? 'Collapse' : personalRecords.length - 5 + ' more'}
              </Text>
            </Pressable>
          )}
        </Card>
      ) : (
        <Card title="Personal Records" style={styles.emptyCard}>
          <Text style={styles.emptyText}>No personal records yet</Text>
          <Text style={styles.emptySubText}>Record your first PR during a workout!</Text>
        </Card>
      )}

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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statSubLabel: {
    fontSize: 10,
    opacity: 0.6,
    marginTop: 2,
  },
  chartCard: {
    marginBottom: 20,
  },
  prCard: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  prItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '600',
  },
  prDetails: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 2,
  },
  prDate: {
    fontSize: 10,
    opacity: 0.6,
  },
  moreText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  expandButton: {
    paddingVertical: 8,
    marginTop: 8,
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
