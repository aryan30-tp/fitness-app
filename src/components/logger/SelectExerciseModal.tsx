import AntDesign from '@expo/vector-icons/AntDesign';
import { useEffect, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';

import { CustomAlert } from '@/components/general/CustomAlert';
import CustomButton from '@/components/general/CustomButton';
import { Text, TextInput, View } from '@/components/general/Themed';
import exercises from '@/data/exercises';
import { getAllCustomExercises, CustomExercise } from '@/db/customExercises';
import { useHapticPress } from '@/hooks/useHapticPress';

type SelectExerciseModal = {
  onSelectExercise: (name: string) => Promise<void>;
};

function SelectExerciseModal({ onSelectExercise }: SelectExerciseModal) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [customExercises, setCustomExercises] = useState<CustomExercise[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'info' | 'error' | 'success'>('info');

  const loadExercises = async () => {
    const saved = await getAllCustomExercises();
    setCustomExercises(saved);
  };

  useEffect(() => {
    if (isOpen) {
      loadExercises();
    }
  }, [isOpen]);

  const merged = [
    ...exercises,
    ...customExercises.map((c) => ({
      name: c.name,
      muscle: c.muscle,
      requiresWeight: c.requiresWeight === 1,
      usesTime: c.usesTime === 1,
    })),
  ];
  const allExercises = merged.sort((a, b) => a.name.localeCompare(b.name));

  const handleOpen = useHapticPress(() => setIsOpen(true));
  const handleClose = useHapticPress(() => {
    setIsOpen(false);
    setSearch('');
  });
  const handleSelectExercise = useHapticPress(async (item: any) => {
    if (isSelecting) return;
    setIsSelecting(true);
    try {
      await onSelectExercise(item.name);
      setIsOpen(false);
      setSearch('');
    } catch (error) {
      console.error('Failed to select exercise:', error);
      setAlertTitle('Error');
      setAlertMessage('Failed to select exercise. Please try again.');
      setAlertType('error');
      setAlertVisible(true);
    } finally {
      setIsSelecting(false);
    }
  });

  return (
    <>
      <CustomButton
        title="Select exercise"
        onPress={() => handleOpen()}
        style={{ marginBottom: 15 }}
      />

      <Modal
        visible={isOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => {}} activeOpacity={1}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ width: '90%', maxHeight: '85%' }}
          >
            <Pressable onPress={() => {}} activeOpacity={1}>
              <View style={[styles.card, styles.modalContent]}>
                <Text style={styles.cardTitle}>Select exercise</Text>
                <AntDesign
                  name="close"
                  onPress={() => handleClose()}
                  size={20}
                  color="gray"
                  style={styles.closeButton}
                />

                <TextInput
                  placeholder="Search..."
                  placeholderTextColor="#999"
                  value={search}
                  onChangeText={setSearch}
                  maxLength={100}
                  style={styles.input}
                  autoFocus={false}
                />

                <FlatList
                  data={allExercises.filter((exercise) =>
                    exercise.name.toLowerCase().includes(search.toLowerCase())
                  )}
                  contentContainerStyle={{ gap: 20, paddingBottom: 20 }}
                  keyExtractor={(item) => item.name}
                  removeClippedSubviews={false}
                  renderItem={({ item }) => (
                    <Pressable
                      onPress={() => handleSelectExercise(item)}
                      disabled={isSelecting}
                      style={{ gap: 3, opacity: isSelecting ? 0.5 : 1 }}
                    >
                      <View>
                        <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
                        <Text style={{ color: 'gray' }}>{(item as any)?.muscle || 'Custom'}</Text>
                      </View>
                    </Pressable>
                  )}
                />
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
      
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        confirmText="OK"
        onConfirm={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setAlertVisible(false);
        }}
      />
    </>
  );
}

export default SelectExerciseModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    padding: 16,
    borderRadius: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalContent: {
    width: '90%',
    height: '80%',
  },
  closeButton: {
    position: 'absolute',
    right: 10,
    top: 10,
  },
  input: {
    padding: 10,
    marginVertical: 10,
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#ccc',
    minHeight: 40,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
