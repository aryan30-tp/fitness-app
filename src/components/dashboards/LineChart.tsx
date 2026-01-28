import React from 'react';
import { View, Text } from '@/components/general/Themed';
import { StyleSheet } from 'react-native';

interface LineChartProps {
  data: { label: string; value: number }[];
  title?: string;
  height?: number;
  color?: string;
}

export function LineChart({ data, title, height = 200, color = '#0A4F06' }: LineChartProps) {
  if (!data || data.length === 0) {
    return (
      <View style={[styles.container, { height }]}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const minValue = 0;
  const range = maxValue - minValue || 1;

  return (
    <View style={[styles.container, { height }]}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      
      <View style={styles.chartArea}>
        {/* Y-axis labels */}
        <View style={styles.yAxis}>
          <Text style={styles.yLabel}>{Math.round(maxValue)}</Text>
          <Text style={styles.yLabel}>{Math.round(maxValue / 2)}</Text>
          <Text style={styles.yLabel}>0</Text>
        </View>

        {/* Chart bars */}
        <View style={styles.barsContainer}>
          {data.map((point, index) => {
            const chartHeight = ((point.value - minValue) / range) * (height - 60);
            return (
              <View key={index} style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(chartHeight, 2),
                      backgroundColor: color,
                    },
                  ]}
                />
                <Text style={styles.xLabel}>{point.label}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 8,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  chartArea: {
    flex: 1,
    flexDirection: 'row',
  },
  yAxis: {
    width: 40,
    justifyContent: 'space-between',
    paddingRight: 8,
  },
  yLabel: {
    fontSize: 10,
    textAlign: 'right',
  },
  barsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },
  barWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  bar: {
    width: '70%',
    borderRadius: 4,
    minWidth: 8,
  },
  xLabel: {
    fontSize: 9,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: 'gray',
    fontSize: 14,
  },
});
