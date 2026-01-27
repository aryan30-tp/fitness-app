import '@testing-library/jest-native/extend-expect';

// Mock Expo modules
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: {
        geminiApiKey: 'test-key',
      },
    },
  },
}));

// Mock async storage
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    getAllKeys: jest.fn(),
    multiGet: jest.fn(),
    multiSet: jest.fn(),
    clear: jest.fn(),
  },
}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  ...jest.requireActual('react-native-reanimated'),
  useAnimatedStyle: () => ({}),
  useSharedValue: (val) => ({ value: val }),
  withTiming: (val) => val,
  withSpring: (val) => val,
  FadeIn: { duration: () => ({}) },
  SlideInUp: { delay: () => ({ duration: () => ({}) }) },
  SlideInDown: { delay: () => ({ duration: () => ({}) }) },
  SlideInRight: { duration: () => ({}) },
  SlideInLeft: { duration: () => ({}) },
}));

// Mock expo-router
jest.mock('expo-router', () => ({
  __esModule: true,
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
  Link: ({ children }) => children,
  Stack: { Screen: () => null },
  Redirect: () => null,
  useFocusEffect: jest.fn(),
}));

// Mock expo-sqlite to avoid native/ESM parsing during tests
jest.mock('expo-sqlite', () => ({
  __esModule: true,
  openDatabaseSync: jest.fn(() => ({
    getAllAsync: jest.fn(),
    runAsync: jest.fn(),
    closeSync: jest.fn(),
  })),
}));

// Mock expo-crypto for UUID generation in tests
jest.mock('expo-crypto', () => ({
  __esModule: true,
  randomUUID: jest.fn(() => 'test-uuid-' + Math.random().toString(36).substr(2, 9)),
}));

// Suppress console errors in tests unless explicitly needed
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: ReactDOM.render') ||
        args[0].includes('Not implemented: HTMLFormElement.prototype.submit'))
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});
