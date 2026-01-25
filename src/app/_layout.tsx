import { Stack, router } from 'expo-router'; // Add router
import { useColorScheme, Platform } from 'react-native';
import {
  ThemeProvider,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import Colors from '@/constants/Colors';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';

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
  const theme = Colors[colorScheme ?? 'light'];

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

  useEffect(() => {
    if (Platform.OS === 'android') {
      const navBarColor = colorScheme === 'dark' ? Colors.dark.background : Colors.light.background;
      SystemUI.setBackgroundColorAsync(navBarColor);
    }
  }, [colorScheme]);

  if (!appIsReady) {
    return null; // Or a custom loading component
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.background }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
            <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="workout/current" options={{ title: 'Workout' }} />
          <Stack.Screen name="workout/[id]" options={{ title: 'Workout' }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} /> 
                    </Stack>
                  </ThemeProvider>
                </SafeAreaView>
                </GestureHandlerRootView>
              );
            }
