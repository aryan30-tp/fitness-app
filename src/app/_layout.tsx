import {
  ThemeProvider,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, router } from 'expo-router'; // Add router
import * as SplashScreen from 'expo-splash-screen';
import * as SQLite from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CustomSplashScreen from '@/components/general/SplashScreen';
import Colors from '@/constants/Colors';

import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { GestureHandlerRootView, State } from 'react-native-gesture-handler';

import { dbName, getDB } from '@/db';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useWorkouts, useProfile } from '@/store'; // Add useProfile
import { getTutorialShown, setTutorialShown } from '@/db/profile'; // Import tutorial functions

// Keep the native splash visible until we decide to hide it
SplashScreen.preventAutoHideAsync().catch(() => {});

DarkTheme.colors.primary = Colors.dark.tint;
DefaultTheme.colors.primary = Colors.light.tint;

export default function RootLayout() {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const [syncDb, setSyncDb] = useState<SQLite.SQLiteDatabase | null>(null);

  const loadWorkouts = useWorkouts((state) => state.loadWorkouts);
  const loadUserProfile = useProfile((state) => state.loadUserProfile); // Add this
  const loadThemePreference = useProfile((state) => state.loadThemePreference);
  const userProfile = useProfile((state) => state.userProfile); // Add this
  const [appIsReady, setAppIsReady] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false); // New state
  const [splashDone, setSplashDone] = useState(false);
  const splashDelayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [previousTheme, setPreviousTheme] = useState(theme);
  const transition = useSharedValue(1);
  const lastThemeRef = useRef(theme);
  const splashOpacity = useSharedValue(1);
  const [nativeSplashHidden, setNativeSplashHidden] = useState(false);
  const [tutorialVisible, setTutorialVisible] = useState(false); // New state for tutorial visibility

  useEffect(() => {
    async function prepare() {
      try {
        // Initialize database first, then load workouts and profile
        const database = await getDB();
        setSyncDb(database);
        await loadWorkouts();
        await loadUserProfile(); // Load user profile
        await loadThemePreference();
        // Show tutorial only on first launch
        const tutorialAlreadyShown = await getTutorialShown();
        if (!tutorialAlreadyShown) {
          setTutorialVisible(true);
          await setTutorialShown();
        }
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
        setInitialLoadComplete(true);
      }
    }
    prepare();
  }, [loadWorkouts, loadUserProfile, loadThemePreference]);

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

  // Hide the native splash once app is ready and theme has resolved
  useEffect(() => {
    if (appIsReady && !nativeSplashHidden) {
      SplashScreen.hideAsync().finally(() => setNativeSplashHidden(true));
    }
  }, [appIsReady, nativeSplashHidden, colorScheme]);

  // Smoothly crossfade between theme backgrounds
  useEffect(() => {
    const oldTheme = lastThemeRef.current;
    setPreviousTheme(oldTheme);
    lastThemeRef.current = theme;
    transition.value = 0;
    transition.value = withTiming(1, { duration: 1500 });
  }, [theme, transition]);

  // Fade out splash once app is ready
  useEffect(() => {
    if (appIsReady) {
      // wait a bit before fading out to let splash linger
      splashDelayTimer.current = setTimeout(() => {
        splashOpacity.value = withTiming(0, { duration: 2000 }, (finished) => {
          if (finished) {
            runOnJS(setSplashDone)(true);
          }
        });
      }, 2000);
    }
    return () => {
      if (splashDelayTimer.current) {
        clearTimeout(splashDelayTimer.current);
      }
    };
  }, [appIsReady, splashOpacity]);

  const newThemeOpacity = useAnimatedStyle(() => ({ opacity: transition.value }));
  const oldThemeOpacity = useAnimatedStyle(() => ({ opacity: 1 - transition.value }));

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Animated.View style={styles.layerContainer}>
        <Animated.View style={[StyleSheet.absoluteFill, oldThemeOpacity]} pointerEvents="none">
          <LinearGradient colors={[previousTheme.gradientStart, previousTheme.gradientEnd]} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, newThemeOpacity]}>
          <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
          <Animated.View style={[styles.content, newThemeOpacity]}>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
              <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="workout/current" options={{ title: 'Workout' }} />
                <Stack.Screen name="workout/[id]" options={{ title: 'Workout' }} />
                <Stack.Screen name="onboarding" options={{ headerShown: false }} />
              </Stack>
            </ThemeProvider>
          </Animated.View>
        </SafeAreaView>
        {!splashDone && (
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.splashOverlay,
              {
                opacity: splashOpacity,
                backgroundColor: colorScheme === 'dark' ? '#000' : '#fff',
              },
            ]}
            pointerEvents="none"
          >
            <CustomSplashScreen />
          </Animated.View>
        )}
      </Animated.View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  layerContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    flex: 1,
  },
  splashOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
});
