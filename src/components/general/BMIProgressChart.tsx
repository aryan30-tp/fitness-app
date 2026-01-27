import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, ActivityIndicator } from 'react-native';

import Colors from '@/constants/Colors';
import { getWeightHistory, WeightHistoryEntry } from '@/db/weightHistory';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

const screenWidth = Dimensions.get('window').width;

// Component to draw connecting lines between points
function ConnectingLine({ fromY, toY, index, color }: { fromY: number; toY: number; index: number; color: string }) {
  const xSpacing = 100 / Math.max(1, 5); // Approximate spacing
  const yDiff = toY - fromY;
  const distance = Math.sqrt(xSpacing * xSpacing + yDiff * yDiff);
  const angle = Math.atan2(yDiff, xSpacing) * (180 / Math.PI);

  return (
    <View
      style={{
        position: 'absolute',
        left: `${(index / 5) * 100}%`,
        top: `${fromY}%`,
        width: `${(100 / 5)}%`,
        height: 2,
        backgroundColor: color,
        opacity: 0.8,
        transform: [{ rotate: `${angle}deg` }, { translateY: -1 }],
        transformOrigin: 'left center',
      }}
    />
  );
}

export function BMIProgressChart() {
  const [history, setHistory] = useState<WeightHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await getWeightHistory();
      setHistory(data);
    } catch (error) {
      console.error('Failed to load weight history:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.tint} />
      </View>
    );
  }

  if (history.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={[styles.emptyIconCircle, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.1)' : 'rgba(10, 79, 6, 0.1)' }]}>
          <Ionicons name="stats-chart" size={48} color={theme.tint} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.text }]}>No Progress Data Yet</Text>
        <Text style={[styles.emptyText, { color: theme.text }]}>
          Update your weight and height weekly to track your BMI progress over time.
        </Text>
      </View>
    );
  }

  // Get current BMI (latest entry)
  const currentBMI = history[history.length - 1].bmi;
  const currentWeight = history[history.length - 1].weight;
  
  // Calculate BMI change
  let bmiChange = 0;
  if (history.length > 1) {
    const previousBMI = history[history.length - 2].bmi;
    bmiChange = currentBMI - previousBMI;
  }

  // Find min and max BMI for scaling
  const bmiValues = history.map(h => h.bmi);
  const minBMI = Math.min(...bmiValues);
  const maxBMI = Math.max(...bmiValues);
  
  // Add 10% padding to top and bottom for better visualization
  const padding = Math.max((maxBMI - minBMI) * 0.1, 1);
  const chartMinBMI = minBMI - padding;
  const chartMaxBMI = maxBMI + padding;
  const bmiRange = chartMaxBMI - chartMinBMI || 1;

  const clampToPercent = (value: number) => Math.min(100, Math.max(0, value));

  // BMI categories
  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Underweight', color: '#3B82F6' };
    if (bmi < 25) return { category: 'Normal', color: '#10B981' };
    if (bmi < 30) return { category: 'Overweight', color: '#F59E0B' };
    return { category: 'Obese', color: '#EF4444' };
  };

  const bmiCategory = getBMICategory(currentBMI);

  // Chart dimensions
  const chartHeight = 200;
  const barWidth = Math.max(20, (screenWidth - 60) / history.length);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.headerSection}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>BMI Progress</Text>
        
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.15)' : 'rgba(10, 79, 6, 0.15)' }]}>
            <Text style={[styles.statLabel, { color: theme.text }]}>Current BMI</Text>
            <Text style={[styles.statValue, { color: theme.tint }]}>{currentBMI.toFixed(1)}</Text>
            <View style={[styles.categoryBadge, { backgroundColor: bmiCategory.color }]}>
              <Text style={styles.categoryText}>{bmiCategory.category}</Text>
            </View>
          </View>

          <View style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.15)' : 'rgba(10, 79, 6, 0.15)' }]}>
            <Text style={[styles.statLabel, { color: theme.text }]}>Current Weight</Text>
            <Text style={[styles.statValue, { color: theme.tint }]}>{currentWeight.toFixed(1)}</Text>
            <Text style={[styles.statUnit, { color: theme.text }]}>kg</Text>
          </View>

          {history.length > 1 && (
            <View style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.15)' : 'rgba(10, 79, 6, 0.15)' }]}>
              <Text style={[styles.statLabel, { color: theme.text }]}>BMI Change</Text>
              <View style={styles.changeContainer}>
                <Ionicons 
                  name={bmiChange > 0 ? 'trending-up' : bmiChange < 0 ? 'trending-down' : 'remove'} 
                  size={24} 
                  color={bmiChange > 0 ? theme.tint : bmiChange < 0 ? '#c02626' : theme.text}
                />
                <Text style={[
                  styles.changeValue,
                  { color: bmiChange > 0 ? theme.tint : bmiChange < 0 ? '#c02626' : theme.text }
                ]}>
                  {bmiChange > 0 ? '+' : ''}{bmiChange.toFixed(1)}
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <View style={styles.chartSection}>
        <Text style={[styles.chartTitle, { color: theme.text }]}>BMI Trend</Text>
        <View style={[styles.chart, { backgroundColor: theme.textInputBackground, borderColor: theme.tabIconDefault }]}>
          <View style={styles.chartContent}>
            {/* Y-axis label */}
            <View style={styles.yAxisLabelContainer}>
              <Text style={[styles.yAxisTitle, { color: theme.text }]}>BMI</Text>
            </View>

            {/* Y-axis */}
            <View style={styles.yAxis}>
              <Text style={[styles.yAxisLabel, { color: theme.text }]}>{chartMaxBMI.toFixed(1)}</Text>
              <Text style={[styles.yAxisLabel, { color: theme.text }]}>{((chartMinBMI + chartMaxBMI) / 2).toFixed(1)}</Text>
              <Text style={[styles.yAxisLabel, { color: theme.text }]}>{chartMinBMI.toFixed(1)}</Text>
            </View>

            {/* Chart area */}
            <View style={styles.lineChartContainer}>
              {/* Grid lines */}
              {[0, 1, 2, 3, 4].map((i) => (
                <View
                  key={`grid-${i}`}
                  style={[
                    styles.gridLine,
                    {
                      top: `${(i / 4) * 100}%`,
                      borderColor: theme.tabIconDefault,
                    },
                  ]}
                />
              ))}

              {/* Connecting lines and points */}
              {history.map((entry, index) => {
                const normalizedBMI = (entry.bmi - chartMinBMI) / bmiRange;
                const yPosition = clampToPercent((1 - normalizedBMI) * 100);

                return (
                  <View key={`point-${index}`}>
                    {/* Line to next point */}
                    {index < history.length - 1 && (
                      <ConnectingLine
                        fromY={yPosition}
                        toY={clampToPercent((1 - (history[index + 1].bmi - chartMinBMI) / bmiRange) * 100)}
                        index={index}
                        color={theme.tint}
                      />
                    )}

                    {/* Data point */}
                    <View
                      style={[
                        styles.dataPoint,
                        {
                          top: `${yPosition}%`,
                          left: `${(index / (history.length - 1 || 1)) * 100}%`,
                          backgroundColor: theme.tint,
                        },
                      ]}
                    />
                  </View>
                );
              })}

              {/* Baseline */}
              <View style={[styles.baseline, { borderColor: theme.tabIconDefault }]} />
            </View>
          </View>

          {/* X-axis labels */}
          <View style={styles.xAxisContainer}>
            <View style={styles.xAxisLabels}>
              {history.map((entry, index) => {
                const step = Math.ceil(history.length / 6);
                if (history.length <= 6 || index % step === 0 || index === history.length - 1) {
                  const date = entry.createdAt;
                  const label = `${date.getMonth() + 1}/${date.getDate()}`;
                  return (
                    <Text key={`label-${index}`} style={[styles.xLabel, { color: theme.text }]}>
                      {label}
                    </Text>
                  );
                }
                return null;
              })}
            </View>
            {/* X-axis label */}
            <Text style={[styles.xAxisTitle, { color: theme.text }]}>Date</Text>
          </View>
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={[styles.infoTitle, { color: theme.text }]}>BMI Categories</Text>
        <View style={styles.categoryList}>
          <View style={styles.categoryItem}>
            <View style={[styles.categoryDot, { backgroundColor: '#3B82F6' }]} />
            <Text style={[styles.categoryItemText, { color: theme.text }]}>Underweight: Below 18.5</Text>
          </View>
          <View style={styles.categoryItem}>
            <View style={[styles.categoryDot, { backgroundColor: '#10B981' }]} />
            <Text style={[styles.categoryItemText, { color: theme.text }]}>Normal: 18.5 - 24.9</Text>
          </View>
          <View style={styles.categoryItem}>
            <View style={[styles.categoryDot, { backgroundColor: '#F59E0B' }]} />
            <Text style={[styles.categoryItemText, { color: theme.text }]}>Overweight: 25 - 29.9</Text>
          </View>
          <View style={styles.categoryItem}>
            <View style={[styles.categoryDot, { backgroundColor: '#EF4444' }]} />
            <Text style={[styles.categoryItemText, { color: theme.text }]}>Obese: 30 and above</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 20,
  },
  headerSection: {
    padding: 20,
    paddingBottom: 0,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statsContainer: {
    gap: 12,
  },
  statCard: {
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  statUnit: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  changeValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  chartSection: {
    padding: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  chart: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    minHeight: 300,
  },
  chartContent: {
    flexDirection: 'row',
    height: 200,
    marginBottom: 16,
    position: 'relative',
  },
  yAxisLabelContainer: {
    width: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  yAxisTitle: {
    fontSize: 14,
    fontWeight: '600',
    transform: [{ rotate: '-90deg' }],
  },
  yAxis: {
    width: 45,
    justifyContent: 'space-between',
    paddingRight: 8,
    alignItems: 'flex-end',
  },
  yAxisLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  lineChartContainer: {
    flex: 1,
    position: 'relative',
    marginLeft: 8,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    borderBottomWidth: 1,
  },
  dataPoint: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: -5,
    marginTop: -5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  baseline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    borderBottomWidth: 1,
  },
  xAxisContainer: {
    alignItems: 'center',
  },
  xAxisLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingLeft: 75,
    marginTop: 8,
    width: '100%',
  },
  xLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  xAxisTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  infoSection: {
    padding: 20,
    paddingTop: 0,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  categoryList: {
    gap: 8,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryItemText: {
    fontSize: 14,
  },
});
