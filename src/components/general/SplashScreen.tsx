import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

export default function CustomSplashScreen() {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Image
        source={require('../../../assets/main_icon.png')}
        style={styles.icon}
      />
      <Text style={[styles.text, { color: theme.text }]}>FitYou</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  icon: {
    width: 220,
    height: 220,
    marginBottom: 50,
    resizeMode: 'contain',
  },
  text: {
    fontSize: 44,
    fontWeight: '700',
    letterSpacing: 4,
  },
});
