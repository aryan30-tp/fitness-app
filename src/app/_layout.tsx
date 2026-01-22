import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import {
  ThemeProvider,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import Colors from '@/constants/Colors';

import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import * as SQLite from 'expo-sqlite';

import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import { dbName, getDB } from '@/db';
import { useWorkouts } from '@/store';
import { useEffect, useState } from 'react';

DarkTheme.colors.primary = Colors.dark.tint;
DefaultTheme.colors.primary = Colors.light.tint;

// SQLite.deleteDatabaseSync(dbName);

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [syncDb, setSyncDb] = useState<SQLite.SQLiteDatabase | null>(null);

  const loadWorkouts = useWorkouts((state) => state.loadWorkouts);

  // Always call hooks at the top level
  useDrizzleStudio(syncDb);

  useEffect(() => {
    // Initialize database first, then load workouts
    const init = async () => {
      const database = await getDB();
      setSyncDb(database);
      await loadWorkouts();
    };
    init();
  }, [loadWorkouts]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="index" options={{ title: 'Home' }} />
          <Stack.Screen name="workout/current" options={{ title: 'Workout' }} />
          <Stack.Screen name="workout/[id]" options={{ title: 'Workout' }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
