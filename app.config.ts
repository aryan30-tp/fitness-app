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
    geminiApiKey: process.env.GEMINI_API_KEY || '',
  },
  owner: 'aryan30-tp',
  runtimeVersion: {
    policy: 'sdkVersion',
  },
};

export default config;
