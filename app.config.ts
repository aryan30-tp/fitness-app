import 'dotenv/config';
import { ExpoConfig } from '@expo/config-types';

const config: ExpoConfig = {
  name: 'FitYou',
  slug: 'FitYou',
  scheme: 'notjustfit',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/image1.png',
  userInterfaceStyle: 'automatic',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  ios: {
    supportsTablet: true,
    buildNumber: '1',
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/image1.png',
      backgroundColor: '#ffffff',
    },
    package: 'com.anonymous.fitness',
    versionCode: 1,
    permissions: [],
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-font',
    [
      'expo-sqlite',
      {
        dbName: 'FitYou.db',
      },
    ],
  ],
  extra: {
    router: {
      origin: false,
    },
    eas: {
      projectId: '8a567708-adfc-44b1-afe0-ef7fb66f6412',
    },
    geminiApiKey: process.env.GEMINI_API_KEY || '',
  },
  owner: 'aryan_agrawal',
  runtimeVersion: {
    policy: 'sdkVersion',
  },
};

export default config;
