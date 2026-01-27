import React, { ReactNode } from 'react';
import { View, Text, ScrollView } from 'react-native';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

import CustomButton from './CustomButton';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, info);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} onReset={this.resetError} />;
    }

    return this.props.children;
  }
}

const ErrorFallback: React.FC<{ error: Error | null; onReset: () => void }> = ({ error, onReset }) => {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  return (
    <ScrollView
      contentContainerStyle={{
        flex: 1,
        backgroundColor: theme.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      }}
    >
      <View style={{ alignItems: 'center', gap: 20 }}>
        <Text style={{ fontSize: 32, fontWeight: 'bold', color: theme.text, textAlign: 'center' }}>
          Oops! Something went wrong
        </Text>
        <Text style={{ fontSize: 16, color: theme.tabIconDefault, textAlign: 'center', lineHeight: 24 }}>
          We encountered an unexpected error. Our team has been notified. Please try again.
        </Text>
        {error && __DEV__ && (
          <View
            style={{
              backgroundColor: 'rgba(255, 0, 0, 0.1)',
              padding: 12,
              borderRadius: 8,
              marginVertical: 10,
              maxHeight: 150,
            }}
          >
            <Text style={{ color: '#ff6b6b', fontSize: 12, fontFamily: 'monospace' }}>
              {error.message}
            </Text>
          </View>
        )}
        <CustomButton title="Try Again" onPress={onReset} style={{ marginTop: 10 }} />
      </View>
    </ScrollView>
  );
};

export default ErrorBoundary;
