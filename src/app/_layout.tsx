import { Stack, router } from 'expo-router'; // Add router
import { useColorScheme } from 'react-native';
import {
  ThemeProvider,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import Colors from '@/constants/Colors';
import * as SplashScreen from 'expo-splash-screen';

import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import * as SQLite from 'expo-sqlite';

import { GestureHandlerRootView, State } from 'react-native-gesture-handler';
import { dbName, getDB } from '@/db';
import { useWorkouts, useProfile } from '@/store'; // Add useProfile
import { useEffect, useState } from 'react';

DarkTheme.colors.primary = Colors.dark.tint;
DefaultTheme.colors.primary = Colors.light.tint;

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const systemColorScheme = useColorScheme();
  const themePreference = useProfile((state) => state.themePreference);
  const colorScheme = themePreference === 'system' ? systemColorScheme : themePreference;

  const [syncDb, setSyncDb] = useState<SQLite.SQLiteDatabase | null>(null);

  const loadWorkouts = useWorkouts((state) => state.loadWorkouts);
  const loadUserProfile = useProfile((state) => state.loadUserProfile); // Add this
  const userProfile = useProfile((state) => state.userProfile); // Add this
  const [appIsReady, setAppIsReady] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false); // New state

  // Always call hooks at the top level
  useDrizzleStudio(syncDb);

  useEffect(() => {
    async function prepare() {
      try {
        // Simulate a longer loading time if needed, e.g., fetching data, loading assets
        await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5 seconds delay

        // Initialize database first, then load workouts and profile
        const database = await getDB();
        setSyncDb(database);
        await loadWorkouts();
        await loadUserProfile(); // Load user profile
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
        await SplashScreen.hideAsync(); // Ensure splash screen is hidden before navigating
        setInitialLoadComplete(true); // Mark initial load as complete
      }
    }
    prepare();
  }, [loadWorkouts, loadUserProfile]); // Add loadUserProfile to dependencies

  // Check if initial loading is complete and user profile needs to be set up
  useEffect(() => {
    if (initialLoadComplete && userProfile === null) {
      router.replace('/onboarding'); // Redirect to onboarding screen
    }
  }, [initialLoadComplete, userProfile]);

  if (!appIsReady) {
    return null; // Or a custom loading component
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="workout/current" options={{ title: 'Workout' }} />
          <Stack.Screen name="workout/[id]" options={{ title: 'Workout' }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} /> 
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
