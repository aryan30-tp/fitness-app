import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { UserProfile } from '@/types/models';

import CustomButton from './CustomButton';
import { View, Text } from './Themed';

type WeeklyUpdateModalProps = {
  visible: boolean;
  currentProfile: UserProfile;
  onUpdate: (weight: number, height: number) => void;
  onDismiss: () => void;
};

export function WeeklyUpdateModal({
  visible,
  currentProfile,
  onUpdate,
  onDismiss,
}: WeeklyUpdateModalProps) {
  const [weight, setWeight] = useState(currentProfile.weight.toString());
  const [height, setHeight] = useState(currentProfile.height.toString());
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const handleUpdate = () => {
    const weightNum = parseFloat(weight);
    const heightNum = parseFloat(height);

    if (isNaN(weightNum) || weightNum <= 0) {
      return;
    }
    if (isNaN(heightNum) || heightNum <= 0) {
      return;
    }

    onUpdate(weightNum, heightNum);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onDismiss}
        >
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
              <View style={[styles.iconContainer, { backgroundColor: colorScheme === 'dark' ? 'rgba(255, 107, 53, 0.15)' : 'rgba(10, 79, 6, 0.15)' }]}>
                <Ionicons name="body" size={32} color={theme.tint} />
              </View>

              <Text style={styles.title}>Monthly Check-In</Text>
              <Text style={styles.subtitle}>
                Stay on track! Update your weight and height monthly to get personalized recommendations.
              </Text>

              <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Weight (kg)</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.textInputBackground,
                        color: theme.text,
                        borderColor: theme.tabIconDefault,
                      },
                    ]}
                    value={weight}
                    onChangeText={setWeight}
                    keyboardType="decimal-pad"
                    placeholder="Enter weight"
                    placeholderTextColor={theme.tabIconDefault}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Height (cm)</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.textInputBackground,
                        color: theme.text,
                        borderColor: theme.tabIconDefault,
                      },
                    ]}
                    value={height}
                    onChangeText={setHeight}
                    keyboardType="decimal-pad"
                    placeholder="Enter height"
                    placeholderTextColor={theme.tabIconDefault}
                  />
                </View>
              </ScrollView>

              <View style={styles.buttonGroup}>
                <CustomButton
                  title="Update"
                  onPress={handleUpdate}
                  style={styles.updateButton}
                />
                <CustomButton
                  title="Remind me later"
                  onPress={onDismiss}
                  type="outline"
                  style={styles.dismissButton}
                />
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    flex: 1,
    width: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 24,
    lineHeight: 20,
  },
  form: {
    maxHeight: 200,
  },
  inputGroup: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  buttonGroup: {
    gap: 12,
    marginTop: 8,
    backgroundColor: 'transparent',
  },
  updateButton: {
    width: '100%',
  },
  dismissButton: {
    width: '100%',
  },
});
