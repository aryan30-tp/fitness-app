# FitYou

FitYou is a mobile personal fitness companion built with React Native and Expo. It combines structured workout logging, progress analytics, recovery tracking, and an AI trainer that can generate suggestions and plans. Please note its deployment link has expired (EAS)

## Highlights

- **Complete workout logging** with sets, reps, weight, time-based sets, and real-time session flow.
- **Workout templates** to build, save, and reuse structured routines.
- **Exercise library + custom exercises** with custom muscle groups and movement types.
- **Progress analytics** for BMI, weight history, and personal records.
- **Recovery tracking** for sleep, energy, and soreness trends.
- **AI trainer** for guided advice, plans, and on-demand Q&A (Groq + Gemini fallback).
- **Offline-first** local data storage with automatic migrations.
- **Polished UX** with theming, haptics, and smooth animations.

## Feature Tour

### Workouts
- **Live workout session**: Start, log, and finish sessions with clean, focused UI.
- **Exercise logging**: Multiple set types (weight, reps, duration).
- **Personal records**: Automatic best-set tracking and milestone visibility.
- **Rest timer**: Guided rest periods between sets.

### Templates & Customization
- **Workout templates**: Build reusable routines for push/pull/legs, HIIT, etc.
- **Custom exercises**: Create movements not in the default catalog.
- **Custom muscle groups**: Define categories that match your training style.

### Analytics
- **Progress dashboard**: Consolidated view of trends and milestones.
- **BMI tracker**: Visual history with trend insight.
- **Weight history**: Charted changes over time.

### Recovery
- **Recovery logs**: Record sleep, energy level, and soreness.
- **Trend insight**: Track consistency and patterns across weeks.

### AI Trainer
- **Chat-based guidance**: Ask questions about workouts, nutrition, or recovery.
- **Workout suggestions**: Tailored routines based on profile and goals.
- **Persistent chat history**: Resume your coaching conversations anytime.

### Experience & Reliability
- **Offline-first**: Core features work without connectivity.
- **Theme support**: System, light, and dark mode.
- **Haptic feedback**: Tactile interactions across key controls.
- **Local database**: SQLite with automatic schema migrations.

## Tech Stack

- **React Native (Expo)** + **Expo Router**
- **TypeScript**
- **Zustand** for state management
- **expo-sqlite** for local persistence
- **Groq API** + **Gemini API** for AI features
- **Jest** for unit tests

## Getting Started

### Prerequisites
- Node.js 18+ and npm 9+
- Expo CLI (`npm install -g eas-cli`)
- Android Studio/SDK or Xcode (for native builds)

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables**
   Create a `.env` file and add your API keys.
   ```env
   CI_GROQ_API_KEY=your_groq_api_key_here
   ```
   For Gemini setup, see GEMINI_API_SETUP.md.

3. **Start the app**
   ```bash
   npm start
   ```

## Project Structure

```
FitYou/
├── src/
│   ├── app/                    # Expo Router screens
│   │   ├── (tabs)/            # Main tabs (Home, Analytics, Chatbot, Settings)
│   │   └── workout/           # Workout routes
│   ├── components/            # UI, dashboards, chatbot, logger
│   ├── db/                    # SQLite queries & migrations
│   ├── services/              # Business logic & AI clients
│   ├── store/                 # Zustand state
│   ├── utils/                 # Helper utilities
│   └── types/                 # TypeScript types
├── android/                   # Android native project
├── app.config.ts              # Expo configuration
├── eas.json                   # EAS build profiles
└── README.md
```

## Scripts

- `npm start` — Start Expo dev server
- `npm test` — Run unit tests
- `npm run lint` — Lint codebase

## Build (Android)

- **Preview build**
  ```bash
  eas build --platform android --profile preview
  ```

- **Production build**
  ```bash
  eas build --platform android --profile production
  ```

## Data & Security Notes

- All user data is stored locally in SQLite.
- API keys are provided via environment variables or EAS Secrets for builds.
- No authentication is required in the current version.

## Troubleshooting

- **Reset Metro cache**
  ```bash
  npm start -- --clear
  ```
- **Common build issues**: remove `node_modules` and reinstall.

## License

MIT
