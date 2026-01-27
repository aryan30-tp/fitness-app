import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';

import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
export default function CustomSplashScreen() {
  const colorScheme = usePreferredColorScheme();
  const isLight = colorScheme === 'light';

  return (
    <View style={[styles.container, { backgroundColor: isLight ? '#fff' : '#000' }]}> 
      <View style={[styles.iconCircle, { borderColor: isLight ? '#0A4F06' : '#ffffffaa', backgroundColor: isLight ? '#fff' : '#111' }]}>
        <Image
          source={isLight ? require('../../../assets/image1.png') : require('../../../assets/image.png')}
          style={styles.icon}
        />
      </View>
      <Text style={[styles.text, { color: isLight ? '#0A4F06' : '#fff' }]}>FitYou</Text>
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
    backgroundColor: '#000',
  },
  icon: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
  },
  iconCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#ffffffaa',
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  text: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 4,
    color: '#fff',
  },
});
