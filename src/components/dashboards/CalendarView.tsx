import React, { useEffect, useState } from 'react';
import { View, Text } from '@/components/general/Themed';
import { StyleSheet, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '@/components/general/Card';
import { useWorkouts } from '@/store';

type DayData = {
  date: string;
  dayOfWeek: string;
  workoutCount: number;
  volume: number;
  exerciseNames: string[];
};

export function CalendarView() {
  const workouts = useWorkouts((state) => state.workouts);
  const [weeks, setWeeks] = useState<DayData[][]>([]);
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);

  useEffect(() => {
    calculateCalendarData();
  }, [workouts]);

  const calculateCalendarData = () => {
    // Get last 4 weeks of data
    const now = new Date();
    const allDays: DayData[] = [];

    for (let i = 27; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });

      const dayWorkouts = workouts.filter(
        (w) => w.createdAt.toISOString().split('T')[0] === dateStr
      );

      let volume = 0;
      const exerciseNames: string[] = [];

      dayWorkouts.forEach((workout) => {
        if (workout.exercises && Array.isArray(workout.exercises)) {
          workout.exercises.forEach((ex) => {
            exerciseNames.push(ex.name);
            if (ex.sets && Array.isArray(ex.sets)) {
              ex.sets.forEach((set) => {
                const weight = parseFloat(String(set.weight ?? 0)) || 0;
                const reps = parseFloat(String(set.reps ?? 0)) || 0;
                volume += weight * reps;
              });
            }
          });
        }
      });

      allDays.push({
        date: dateStr,
        dayOfWeek,
        workoutCount: dayWorkouts.length,
        volume,
        exerciseNames: [...new Set(exerciseNames)],
      });
    }

    // Split into weeks
    const weeksData = [];
    for (let i = 0; i < 4; i++) {
      weeksData.push(allDays.slice(i * 7, (i + 1) * 7));
    }
    setWeeks(weeksData);
  };

  const getColor = (workoutCount: number): string => {
    if (workoutCount === 0) return '#f0f0f0';
    if (workoutCount === 1) return '#c8e6c9';
    if (workoutCount === 2) return '#66bb6a';
    if (workoutCount >= 3) return '#2e7d32';
    return '#0A4F06';
  };

  const getTotalStats = () => {
    const last30Days = weeks.flat();
    const workoutDays = last30Days.filter((d) => d.workoutCount > 0).length;
    const totalVolume = last30Days.reduce((sum, d) => sum + d.volume, 0);
    const totalWorkouts = last30Days.reduce((sum, d) => sum + d.workoutCount, 0);

    return { workoutDays, totalVolume, totalWorkouts };
  };

  const stats = getTotalStats();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Workout Calendar</Text>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <Card title="Workouts" style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalWorkouts}</Text>
          <Text style={styles.statSubtext}>Last 30 days</Text>
        </Card>
        <Card title="Active Days" style={styles.statCard}>
          <Text style={styles.statValue}>{stats.workoutDays}</Text>
          <Text style={styles.statSubtext}>Out of 30</Text>
        </Card>
        <Card title="Total Volume" style={styles.statCard}>
          <Text style={styles.statValue}>{formatVolume(stats.totalVolume)}</Text>
          <Text style={styles.statSubtext}>lbs × reps</Text>
        </Card>
      </View>

      {/* Calendar Grid */}
      <Card title="Last 4 Weeks" style={styles.calendarCard}>
        <View style={styles.weeksContainer}>
          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.week}>
              <View style={styles.weekDays}>
                {week.map((day, dayIndex) => (
                  <Pressable
                    key={dayIndex}
                    style={[
                      styles.dayCell,
                      {
                        backgroundColor: getColor(day.workoutCount),
                        opacity: day.workoutCount > 0 ? 1 : 0.5,
                      },
                    ]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text
                      style={[
                        styles.dayLabel,
                        {
                          color:
                            day.workoutCount > 1 ? '#fff' : day.workoutCount === 1 ? '#333' : '#999',
                        },
                      ]}
                    >
                      {day.workoutCount}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.weekNumber}>
                {weeks.indexOf(week) * 7 + 1} - {(weeks.indexOf(week) + 1) * 7}
              </Text>
            </View>
          ))}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#f0f0f0' }]} />
            <Text style={styles.legendText}>No workout</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#c8e6c9' }]} />
            <Text style={styles.legendText}>1 workout</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#66bb6a' }]} />
            <Text style={styles.legendText}>2 workouts</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#2e7d32' }]} />
            <Text style={styles.legendText}>3+ workouts</Text>
          </View>
        </View>
      </Card>

      {/* Day Details */}
      {selectedDay && selectedDay.workoutCount > 0 && (
        <Card title="Workout Details" style={styles.detailCard}>
          <Text style={styles.detailDate}>
            {new Date(selectedDay.date).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
          <View style={styles.detailStats}>
            <View>
              <Text style={styles.detailLabel}>Workouts</Text>
              <Text style={styles.detailValue}>{selectedDay.workoutCount}</Text>
            </View>
            <View>
              <Text style={styles.detailLabel}>Volume</Text>
              <Text style={styles.detailValue}>{formatVolume(selectedDay.volume)}</Text>
            </View>
          </View>

          {selectedDay.exerciseNames.length > 0 && (
            <>
              <Text style={styles.exercisesTitle}>Exercises</Text>
              <View style={styles.exercisesList}>
                {selectedDay.exerciseNames.map((name, index) => (
                  <View key={index} style={styles.exerciseTag}>
                    <Ionicons name="checkmark-circle" size={14} color="#0A4F06" />
                    <Text style={styles.exerciseTagText}>{name}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </Card>
      )}

      {selectedDay && selectedDay.workoutCount === 0 && (
        <Card title="No Workouts" style={styles.detailCard}>
          <Text style={styles.noWorkoutText}>
            {new Date(selectedDay.date).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
            })}
            {' — '}
            Rest day or no logging
          </Text>
        </Card>
      )}

      <View style={styles.spacer} />
    </ScrollView>
  );
}

function formatVolume(volume: number): string {
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M`;
  }
  if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}K`;
  }
  return volume.toFixed(0);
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
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0A4F06',
  },
  statSubtext: {
    fontSize: 10,
    opacity: 0.6,
    marginTop: 4,
  },
  calendarCard: {
    marginBottom: 20,
  },
  weeksContainer: {
    gap: 16,
  },
  week: {
    marginVertical: 8,
  },
  weekDays: {
    flexDirection: 'row',
    gap: 4,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  weekNumber: {
    fontSize: 10,
    opacity: 0.5,
    marginTop: 4,
    textAlign: 'center',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 11,
    opacity: 0.7,
  },
  detailCard: {
    marginBottom: 20,
  },
  detailDate: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  detailStats: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0A4F06',
  },
  exercisesTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  exercisesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  exerciseTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10, 79, 6, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  exerciseTagText: {
    fontSize: 11,
    fontWeight: '500',
  },
  noWorkoutText: {
    fontSize: 13,
    opacity: 0.6,
    textAlign: 'center',
    paddingVertical: 12,
  },
  spacer: {
    height: 40,
  },
});
