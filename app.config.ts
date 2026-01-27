import 'dotenv/config';
import { ExpoConfig } from '@expo/config-types';

const config: ExpoConfig = {
  name: 'FitYou',
  slug: 'FitYou',
  version: '1.0.0',
  web: {
    favicon: './assets/favicon.png',
  },
  extra: {
    router: {
      origin: false,
    },
    eas: {
      projectId: 'f0e0954f-c498-496f-9afd-136241ac7550',
    },
    // SECURITY: geminiApiKey - must be set via EAS Build secrets in the Expo dashboard
    // Never hardcode API keys in source code!
    // See: https://docs.expo.dev/eas-build/secrets/
    geminiApiKey: process.env.GEMINI_API_KEY || '',
  },
  owner: 'aryan30-tp',
  runtimeVersion: {
    policy: 'sdkVersion',
  },
};

export default config;
