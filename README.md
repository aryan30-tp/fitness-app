# FitYou - Personal Fitness Companion

A comprehensive mobile fitness tracking application built with React Native and Expo that combines workout logging, AI-powered personalized training suggestions, nutrition guidance, and recovery tracking.

## 🎯 Features

### Core Features
- **Workout Tracking**: Log exercises, sets, reps, weight, and duration with real-time workout sessions
- **Exercise Library**: 500+ predefined exercises with custom exercise creation support
- **Workout Templates**: Create, save, and reuse custom workout templates for consistency
- **Progress Dashboard**: Visual tracking of BMI, weight history, and fitness progress
- **Personal Records**: Automatic tracking of one-rep maxes and performance milestones

### AI Features  
- **AI Chatbot**: Powered by Groq LLM for personalized workout suggestions, nutrition advice, and fitness guidance
- **Smart Workout Generation**: AI-generated workout plans based on user profile, goals, and fitness level
- **Recovery Analytics**: AI analysis of recovery logs to provide insights and recommendations

### User Experience
- **Dark/Light Theme Support**: Automatic system theme detection or manual override
- **Haptic Feedback**: Unified haptic feedback system (globally toggleable) on all interactive elements
- **Offline Support**: Core functionality works offline with automatic sync
- **Performance Optimized**: Smooth animations, efficient database queries, and responsive UI
- **Accessibility**: Comprehensive error handling and validation feedback

### Additional Features
- **Recovery Tracking**: Log sleep hours, energy levels, and soreness for holistic fitness tracking
- **Weight History**: Track weight changes over time with charts and analysis
- **Chat Sessions**: Persistent chat history with the AI trainer for conversation continuity
- **Tutorial System**: Interactive walkthroughs for new users
- **Data Persistence**: SQLite local database with automatic schema migrations

## 🚀 Tech Stack

### Frontend
- **React Native** 0.76.x with Expo 54
- **Expo Router** for file-based routing
- **React Native Reanimated** 3 for smooth animations
- **React Native Gesture Handler** for swipe actions and interactions

### State Management
- **Zustand** for global app state management

### Database
- **expo-sqlite** for local data persistence with automatic migrations

### Styling & UI
- **React Native Theming** with dynamic color schemes
- **Custom Components** with reusable patterns

### AI & APIs
- **Groq API** for fast LLM responses (workout suggestions, nutrition advice)
- **Gemini API** (fallback support for enhanced features)

### Build & Deployment
- **EAS Build** for native Android APK generation
- **EAS Submit** for app store submissions
- **Expo Modules** for native functionality

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm 9+
- Expo CLI (`npm install -g eas-cli`)
- Android Studio/SDK or Xcode (for native builds)
- Git

### Setup

1. **Clone and Install**
   ```bash
   git clone https://github.com/yourusername/fityou.git
   cd FitYou/FitYou
   npm install
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   # Add your API keys:
   # CI_GROQ_API_KEY=your_groq_api_key_here
   ```

3. **Start Development Server**
   ```bash
   npm start
   # Scan QR code with Expo Go app or press 'a' for Android emulator
   ```

## 🏗️ Project Structure

```
FitYou/
├── src/
│   ├── app/                    # Expo Router pages & layouts
│   │   ├── (tabs)/            # Main app tabs
│   │   ├── workout/           # Workout-related routes
│   │   └── _layout.tsx        # Root layout
│   ├── components/
│   │   ├── general/           # Reusable UI components
│   │   ├── chatbot/           # AI chatbot components
│   │   ├── dashboards/        # Analytics & progress screens
│   │   ├── logger/            # Workout logging components
│   │   └── workouts/          # Workout-related components
│   ├── hooks/
│   │   ├── usePreferredColorScheme.ts
│   │   └── useHapticPress.ts  # Haptic feedback hook
│   ├── services/
│   │   ├── groqService.ts     # Groq API client
│   │   ├── workoutService.ts  # Workout business logic
│   │   └── exerciseService.ts # Exercise utilities
│   ├── db/                    # SQLite database layer
│   │   ├── index.ts          # DB initialization & migrations
│   │   ├── profile.ts        # User profile queries
│   │   ├── workouts.ts       # Workout data access
│   │   └── ...               # Other entities
│   ├── store/                 # Zustand state management
│   ├── types/                 # TypeScript type definitions
│   ├── utils/                 # Helper functions
│   ├── constants/             # App constants & colors
│   └── data/                  # Static data (exercises, etc.)
├── android/                   # Android native code
├── app.config.ts              # Expo configuration
├── eas.json                   # EAS build configuration
├── tsconfig.json              # TypeScript configuration
├── package.json               # Dependencies
└── README.md                  # This file
```

## 🎮 Usage Guide

### Logging a Workout
1. Tap "New Workout" in the home tab
2. Select exercises from the library or create custom ones
3. Log sets, reps/duration, and weight
4. Mark exercises as complete
5. Finish workout to save to history

### Using the AI Trainer
1. Go to the Chatbot tab
2. Ask questions about workouts, nutrition, recovery, etc.
3. Request personalized workout plans
4. Tap "Go" to start a suggested workout immediately
5. Chat history persists for future reference

### Customizing Exercises
1. Go to Dashboard → Custom tab
2. Create muscle groups
3. Add custom exercises with options for weight/time
4. Use them like any predefined exercise

### Tracking Progress
1. View BMI Progress in Settings
2. Check Weight History in Dashboard
3. Monitor Personal Records across all exercises
4. View recovery trends in Recovery Tracker

## ⚙️ Configuration

### API Keys
Set up in `.env` (local development only):
```env
CI_GROQ_API_KEY=your_groq_api_key_here
```

For EAS builds, secrets are stored securely via EAS Secrets and referenced in `eas.json`.

### Theming
The app automatically detects system theme. Users can override in Settings:
- System (default)
- Light theme
- Dark theme

### Haptic Feedback
Toggle haptic feedback globally in Settings → Haptic Feedback. Affects all interactive elements.

## 🔨 Development

### Running Tests
```bash
npm test                    # Run jest tests
npm test -- --coverage     # With coverage report
```

### Building for Android

**Development APK (Quick)**
```bash
eas build --platform android --profile preview
```

**Production APK**
```bash
eas build --platform android --profile production
```

**Local Build (Requires Android Studio)**
```bash
cd android
./gradlew assembleRelease
```

### Code Quality
```bash
npm run lint              # Run ESLint
npm run lint:fix          # Fix linting errors
```

## 📊 Database Schema

Key tables:
- `user_profile` - User data (height, weight, goals, settings)
- `workouts` - Workout sessions
- `exercises` - Exercises within workouts
- `sets` - Individual sets/reps/weights
- `weight_history` - Weight tracking over time
- `personal_records` - Best lifts
- `chat_sessions` - AI chat history
- `custom_exercises` - User-created exercises
- `recovery_logs` - Sleep/energy/soreness tracking

Automatic migrations handle schema updates without manual intervention.

## 🔐 Security

- **API Keys**: Never committed to git. Use environment variables.
- **Database**: Local SQLite with no sensitive data encryption needed (user device only)
- **Authentication**: Not required for this version (can be added)
- **Data Privacy**: All data stored locally, no cloud sync by default

### For Production Builds
1. Secrets managed via EAS Secrets
2. API keys injected at build time
3. `.env` file in `.gitignore`
4. Credentials securely stored per platform

## 🐛 Troubleshooting

### App Won't Start
```bash
# Clear cache and reinstall
npm start -- --clear
npm install
```

### Database Errors
- DB auto-migrates on app start
- Clear app data if migration issues occur
- Check Android Studio logs: `adb logcat | grep fitness`

### API Errors
- Verify API keys in `.env` (dev) or EAS Secrets (build)
- Check Groq API rate limits
- Review network connectivity

### Build Failures
```bash
# Clear build cache
rm -rf .expo node_modules
npm install
eas build --platform android --profile production --clear-cache
```

## 📝 Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'Add amazing feature'`
3. Push to branch: `git push origin feature/amazing-feature`
4. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- **Groq** for fast LLM API
- **Expo** for excellent React Native tooling
- **React Native** community for amazing libraries

## 📧 Support

For issues, questions, or suggestions:
- Open an GitHub issue
- Contact: your-email@example.com
- Discord: [Community Server](link)

## 🗺️ Roadmap

- [ ] Cloud sync with Firebase
- [ ] Social features (friend challenges, leaderboards)
- [ ] Advanced analytics & ML predictions
- [ ] iOS support & App Store release
- [ ] Wearable integration (Fitbit, Apple Watch)
- [ ] Video exercise form guides
- [ ] Meal planning & recipe integration
- [ ] Rest timer notifications
- [ ] Community workout sharing

---

**Made with 💪 for fitness enthusiasts**
