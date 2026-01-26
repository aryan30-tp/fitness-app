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
    // SECURITY: geminiApiKey is set via EAS Build secrets (CI_GEMINI_API_KEY)
    // Never embed API keys in .env or source code. Use EAS Build variables instead.
    geminiApiKey: process.env.CI_GEMINI_API_KEY || '',
  },
  owner: 'aryan30-tp',
  runtimeVersion: {
    policy: 'sdkVersion',
  },
};

export default config;
