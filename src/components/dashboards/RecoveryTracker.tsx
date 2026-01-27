import React, { useEffect, useState } from 'react';
import { View, Text } from '@/components/general/Themed';
import { StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import Card from '@/components/general/Card';
import CustomButton from '@/components/general/CustomButton';
import { CustomAlert } from '@/components/general/CustomAlert';
import {
  saveRecoveryLog,
  updateRecoveryLog,
  getRecoveryLogForDate,
  getRecoveryLogsForDateRange,
  RecoveryLog,
} from '@/db/recoveryLogs';
import { LineChart } from './LineChart';

export function RecoveryTracker() {
  const [sleepHours, setSleepHours] = useState('');
  const [energyLevel, setEnergyLevel] = useState(7);
  const [sorenessLevel, setSorenessLevel] = useState(5);
  const [todayLog, setTodayLog] = useState<RecoveryLog | null>(null);
  const [recentLogs, setRecentLogs] = useState<RecoveryLog[]>([]);
  const [chartData, setChartData] = useState<{ label: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  // CustomAlert state
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'success' | 'error' | 'info' | 'confirm'>('info');

  useEffect(() => {
    loadRecoveryData();
  }, []);

  const loadRecoveryData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];

      // Load today's log
      const todaysLog = await getRecoveryLogForDate(today);
      if (todaysLog) {
        setTodayLog(todaysLog);
        setSleepHours(todaysLog.sleep_hours?.toString() || '');
        setEnergyLevel(todaysLog.energy_level || 7);
        setSorenessLevel(todaysLog.soreness_level || 5);
      }

      // Load last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      const logs = await getRecoveryLogsForDateRange(
        sevenDaysAgo.toISOString().split('T')[0],
        today
      );

      setRecentLogs(logs.reverse()); // Oldest first for chart

      // Prepare chart data (energy levels)
      const data = logs.map((log) => ({
        label: new Date(log.log_date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        value: log.energy_level || 0,
      }));
      setChartData(data.reverse()); // Newest last for chart
    } catch (error) {
      console.error('Failed to load recovery data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateId = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const handleSaveLog = async () => {
    if (!sleepHours) {
      setAlertTitle('Input Required');
      setAlertMessage('Please enter your sleep hours');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      const sleepValue = parseFloat(sleepHours);

      if (sleepValue < 0 || sleepValue > 24) {
        setAlertTitle('Invalid Input');
        setAlertMessage('Sleep hours must be between 0 and 24');
        setAlertType('error');
        setAlertVisible(true);
        return;
      }

      if (todayLog) {
        // Update existing log
        await updateRecoveryLog(
          today,
          sleepValue,
          energyLevel,
          sorenessLevel
        );
      } else {
        // Create new log
        await saveRecoveryLog(
          generateId(),
          today,
          sleepValue,
          energyLevel,
          sorenessLevel
        );
      }

      setAlertTitle('Success');
      setAlertMessage(todayLog ? 'Recovery log updated!' : 'Recovery log saved!');
      setAlertType('success');
      setAlertVisible(true);

      // Reload data
      await loadRecoveryData();
    } catch (error) {
      console.error('Failed to save recovery log:', error);
      setAlertTitle('Error');
      setAlertMessage('Failed to save recovery log');
      setAlertType('error');
      setAlertVisible(true);
    }
  };

  const calculateWeeklyAverages = () => {
    if (recentLogs.length === 0) {
      return { avgSleep: 0, avgEnergy: 0, avgSoreness: 0 };
    }

    const totalSleep = recentLogs.reduce((sum, log) => sum + (log.sleep_hours || 0), 0);
    const totalEnergy = recentLogs.reduce((sum, log) => sum + (log.energy_level || 0), 0);
    const totalSoreness = recentLogs.reduce((sum, log) => sum + (log.soreness_level || 0), 0);

    return {
      avgSleep: (totalSleep / recentLogs.length).toFixed(1),
      avgEnergy: (totalEnergy / recentLogs.length).toFixed(0),
      avgSoreness: (totalSoreness / recentLogs.length).toFixed(0),
    };
  };

  if (loading) {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </ScrollView>
    );
  }

  const averages = calculateWeeklyAverages();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Recovery Tracker</Text>

      {/* Today's Log Form */}
      <Card title="Today's Recovery" style={styles.formCard}>

        {/* Sleep Hours */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Sleep Hours (0-24)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 8"
            placeholderTextColor="#999"
            value={sleepHours}
            onChangeText={setSleepHours}
            keyboardType="decimal-pad"
            maxLength={5}
          />
        </View>

        {/* Energy Level */}
        <View style={styles.formGroup}>
          <View style={styles.levelHeader}>
            <Text style={styles.label}>Energy Level</Text>
            <Text style={styles.levelValue}>{energyLevel}/10</Text>
          </View>
          <View style={styles.levelButtons}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
              <Pressable
                key={level}
                style={[
                  styles.levelButton,
                  energyLevel === level && styles.levelButtonActive,
                ]}
                onPress={() => setEnergyLevel(level)}
              >
                <Text style={styles.levelButtonText}>{level}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Soreness Level */}
        <View style={styles.formGroup}>
          <View style={styles.levelHeader}>
            <Text style={styles.label}>Muscle Soreness</Text>
            <Text style={styles.levelValue}>{sorenessLevel}/10</Text>
          </View>
          <View style={styles.levelButtons}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
              <Pressable
                key={level}
                style={[
                  styles.levelButton,
                  sorenessLevel === level && styles.levelButtonActive,
                ]}
                onPress={() => setSorenessLevel(level)}
              >
                <Text style={styles.levelButtonText}>{level}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <CustomButton
          title={todayLog ? 'Update Log' : 'Save Log'}
          onPress={handleSaveLog}
          style={styles.saveButton}
        />
      </Card>

      {/* Weekly Summary */}
      {recentLogs.length > 0 && (
        <Card title="This Week's Average" style={styles.summaryCard}>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Sleep</Text>
              <Text style={styles.summaryValue}>{averages.avgSleep}h</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Energy</Text>
              <Text style={styles.summaryValue}>{averages.avgEnergy}/10</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Soreness</Text>
              <Text style={styles.summaryValue}>{averages.avgSoreness}/10</Text>
            </View>
          </View>
        </Card>
      )}

      {/* Energy Trend Chart */}
      {chartData.length > 0 && (
        <Card title="Energy Level Trend" style={styles.chartCard}>
          <LineChart
            data={chartData}
            height={220}
            color="#4A90E2"
          />
        </Card>
      )}

      {/* History */}
      {recentLogs.length > 0 && (
        <Card title="Recent Logs" style={styles.historyCard}>
          {recentLogs.slice(-7).reverse().map((log) => (
            <View key={log.id} style={styles.historyItem}>
              <View>
                <Text style={styles.historyDate}>
                  {new Date(log.log_date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
              <View style={styles.historyValues}>
                <Text style={styles.historyValue}>
                  💤 {log.sleep_hours?.toFixed(1)}h
                </Text>
                <Text style={styles.historyValue}>
                  ⚡ {log.energy_level}/10
                </Text>
                <Text style={styles.historyValue}>
                  💪 {log.soreness_level}/10
                </Text>
              </View>
            </View>
          ))}
        </Card>
      )}

      {recentLogs.length === 0 && (
        <Card title="Recovery Logs" style={styles.emptyCard}>
          <Text style={styles.emptyText}>No recovery logs yet</Text>
          <Text style={styles.emptySubText}>
            Start tracking your recovery to see patterns
          </Text>
        </Card>
      )}

      <View style={styles.spacer} />

      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onConfirm={() => setAlertVisible(false)}
      />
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
  formCard: {
    marginBottom: 20,
    paddingBottom: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0A4F06',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#000',
  },
  levelButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  levelButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
    width: '18%',
    alignItems: 'center',
  },
  levelButtonActive: {
    backgroundColor: '#0A4F06',
  },
  levelButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  saveButton: {
    marginTop: 8,
    backgroundColor: '#0A4F06',
    paddingVertical: 12,
  },
  summaryCard: {
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0A4F06',
  },
  chartCard: {
    marginBottom: 20,
  },
  historyCard: {
    marginBottom: 20,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  historyDate: {
    fontSize: 13,
    fontWeight: '600',
  },
  historyValues: {
    flexDirection: 'row',
    gap: 12,
  },
  historyValue: {
    fontSize: 12,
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
  loadingText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 40,
  },
  spacer: {
    height: 40,
  },
});
