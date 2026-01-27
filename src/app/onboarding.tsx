import { Picker } from '@react-native-picker/picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';

import { CustomAlert } from '@/components/general/CustomAlert';
import CustomButton from '@/components/general/CustomButton';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useProfile } from '@/store';

export default function OnboardingScreen() {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState<'cutting' | 'bulking'>('cutting');
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');

  const saveProfile = useProfile((state) => state.saveUserProfile);

  const handleSaveProfile = async () => {
    if (!height || !weight || !goal) {
      setAlertTitle('Incomplete');
      setAlertMessage('Please fill in all fields.');
      setAlertVisible(true);
      return;
    }

    const parsedHeight = parseFloat(height);
    const parsedWeight = parseFloat(weight);

    if (isNaN(parsedHeight) || isNaN(parsedWeight) || parsedHeight <= 0 || parsedWeight <= 0) {
      setAlertTitle('Invalid Numbers');
      setAlertMessage('Enter valid, positive numbers for height and weight.');
      setAlertVisible(true);
      return;
    }

    try {
      await saveProfile({ height: parsedHeight, weight: parsedWeight, goal });
      router.replace('/(tabs)'); // Redirect to home tabs after onboarding
    } catch (error) {
      console.error('Failed to save profile:', error);
      setAlertTitle('Error');
      setAlertMessage('Failed to save profile. Please try again.');
      setAlertVisible(true);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertTitle === 'Error' ? 'error' : 'info'}
        onConfirm={() => setAlertVisible(false)}
      />
      <Text style={[styles.title, { color: theme.text }]}>Welcome to FitYou!</Text>
      <Text style={[styles.subtitle, { color: theme.text }]}>Let's set up your profile.</Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.text }]}>Height (cm):</Text>
        <TextInput
          style={[styles.input, { borderColor: theme.tabIconDefault, color: theme.text, backgroundColor: theme.textInputBackground }]}
          keyboardType="numeric"
          value={height}
          onChangeText={setHeight}
          placeholder="e.g., 175"
          placeholderTextColor={theme.tabIconDefault}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.text }]}>Weight (kg):</Text>
        <TextInput
          style={[styles.input, { borderColor: theme.tabIconDefault, color: theme.text, backgroundColor: theme.textInputBackground }]}
          keyboardType="numeric"
          value={weight}
          onChangeText={setWeight}
          placeholder="e.g., 70"
          placeholderTextColor={theme.tabIconDefault}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: theme.text }]}>Goal:</Text>
        <Picker
          selectedValue={goal}
          onValueChange={(itemValue: 'cutting' | 'bulking') => setGoal(itemValue)}
          style={[styles.picker, { color: theme.text, backgroundColor: theme.textInputBackground }]}
          itemStyle={{ color: theme.text }}
        >
          <Picker.Item label="Cutting" value="cutting" />
          <Picker.Item label="Bulking" value="bulking" />
        </Picker>
      </View>

      <CustomButton title="Save Profile" onPress={handleSaveProfile} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
  },
  inputGroup: {
    width: '80%',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    width: '100%',
  },
  picker: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 8,
  }
});
