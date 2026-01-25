import { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useProfile } from '@/store';
import CustomButton from '@/components/general/CustomButton';
import { Picker } from '@react-native-picker/picker';
import Colors from '@/constants/Colors';
import { useColorScheme } from 'react-native';

export default function OnboardingScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState<'cutting' | 'bulking'>('cutting');

  const saveProfile = useProfile((state) => state.saveUserProfile);

  const handleSaveProfile = async () => {
    if (!height || !weight || !goal) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    const parsedHeight = parseFloat(height);
    const parsedWeight = parseFloat(weight);

    if (isNaN(parsedHeight) || isNaN(parsedWeight) || parsedHeight <= 0 || parsedWeight <= 0) {
      Alert.alert('Error', 'Please enter valid numbers for height and weight.');
      return;
    }

    try {
      await saveProfile({ height: parsedHeight, weight: parsedWeight, goal });
      router.replace('/(tabs)'); // Redirect to home tabs after onboarding
    } catch (error) {
      console.error('Failed to save profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Welcome to Fitness App!</Text>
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
