import React, { useRef, useState } from 'react';
import { View } from '@/components/general/Themed';
import { ScrollView, StyleSheet, Dimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { ProgressDashboard } from '@/components/dashboards/ProgressDashboard';
import { CalendarView } from '@/components/dashboards/CalendarView';
import { RecoveryTracker } from '@/components/dashboards/RecoveryTracker';

const { width } = Dimensions.get('window');

export default function AnalyticsScreen() {
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const currentPage = Math.round(contentOffsetX / width);
    setCurrentPage(currentPage);
  };

  const scrollToPage = (page: number) => {
    scrollViewRef.current?.scrollTo({ x: page * width, animated: true });
  };

  const pages = [
    { name: 'Progress', component: <ProgressDashboard /> },
    { name: 'Calendar', component: <CalendarView /> },
    { name: 'Recovery', component: <RecoveryTracker /> },
  ];

  return (
    <View style={styles.container}>
      {/* Carousel Pager */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        showsHorizontalScrollIndicator={false}
        style={styles.carousel}
      >
        {pages.map((page, index) => (
          <View key={index} style={[styles.page, { width }]}>
            {page.component}
          </View>
        ))}
      </ScrollView>

      {/* Dot Indicators */}
      <View style={styles.dotsContainer}>
        {pages.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              {
                backgroundColor: currentPage === index ? '#0A4F06' : '#ccc',
                width: currentPage === index ? 24 : 8,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  carousel: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  navButtons: {
    paddingBottom: 8,
  },
  navButton: {
    alignItems: 'center',
  },
});
