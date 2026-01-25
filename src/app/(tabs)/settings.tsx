import { useState, useEffect } from 'react';
import { View, Text, TextInput, Alert, StyleSheet, Switch } from 'react-native';
import CustomButton from '@/components/general/CustomButton';
import { Picker } from '@react-native-picker/picker';
import Colors from '@/constants/Colors';
import { useColorScheme } from 'react-native';
import { useProfile, useWorkouts } from '@/store';
import { deleteWorkout as deleteWorkoutService } from '@/services/workoutService';
import { getDB } from '@/db';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const userProfile = useProfile((state) => state.userProfile);
  const saveUserProfile = useProfile((state) => state.saveUserProfile);
  const deleteUserProfile = useProfile((state) => state.deleteUserProfile);
  const themePreference = useProfile((state) => state.themePreference);
  const setThemePreference = useProfile((state) => state.setThemePreference);

  const workouts = useWorkouts((state) => state.workouts);
  const currentWorkout = useWorkouts((state) => state.currentWorkout);
  const loadWorkouts = useWorkouts((state) => state.loadWorkouts);

  const [height, setHeight] = useState(userProfile?.height?.toString() || '');
  const [weight, setWeight] = useState(userProfile?.weight?.toString() || '');
  const [goal, setGoal] = useState<'cutting' | 'bulking'>(userProfile?.goal || 'cutting');
  const [selectedTheme, setSelectedTheme] = useState(themePreference);


  useEffect(() => {
    if (userProfile) {
      setHeight(userProfile.height.toString());
      setWeight(userProfile.weight.toString());
      setGoal(userProfile.goal);
    }
  }, [userProfile]);

  useEffect(() => {
    setSelectedTheme(themePreference);
  }, [themePreference]);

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
      await saveUserProfile({ height: parsedHeight, weight: parsedWeight, goal });
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Failed to save profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    }
  };

  const handleResetApp = async () => {
    Alert.alert(
      'Reset App',
      'Are you sure you want to reset the app? This will clear all your workout history and profile data.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          onPress: async () => {
            try {
              // Clear workout history
              const db = await getDB();
              await db.runAsync('DELETE FROM workouts');
              await db.runAsync('DELETE FROM exercises');
              await db.runAsync('DELETE FROM sets');

              // Clear user profile
              await deleteUserProfile();

              // For current workout in state
              useWorkouts.setState({ currentWorkout: null, workouts: [] });

              // Reload workouts after clearing
              await loadWorkouts();

              Alert.alert('Success', 'App has been reset. Please restart the app for full effect.');
            } catch (error) {
              console.error('Failed to reset app:', error);
              Alert.alert('Error', 'Failed to reset app. Please try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Settings</Text>

      {/* Theme Switching */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Theme</Text>
        <Picker
          selectedValue={selectedTheme}
          onValueChange={(itemValue) => setThemePreference(itemValue)}
          style={[styles.picker, { color: theme.text, backgroundColor: theme.textInputBackground }]}
          itemStyle={{ color: theme.text }}
        >
          <Picker.Item label="System" value="system" />
          <Picker.Item label="Light" value="light" />
          <Picker.Item label="Dark" value="dark" />
        </Picker>
      </View>

      {/* User Profile */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Profile</Text>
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
        <CustomButton title="Save Profile Changes" onPress={handleSaveProfile} />
      </View>

      {/* Reset App */}
      <View style={styles.section}>
        <CustomButton title="Reset App" onPress={handleResetApp} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  inputGroup: {
    marginBottom: 15,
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