import CustomButton from '@/components/general/CustomButton';
import { FlatList, Modal, Pressable, StyleSheet, View as RNView } from 'react-native';
import { Text, TextInput } from '@/components/general/Themed';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useState } from 'react';
import exercises from '@/data/exercises';

type SelectExerciseModal = {
  onSelectExercise: (name: string) => Promise<void>;
};

export default function SelectExerciseModal({
  onSelectExercise,
}: SelectExerciseModal) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filteredExercises = exercises.filter((exercise) =>
    exercise.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <CustomButton
        title="Select exercise"
        onPress={() => setIsOpen(true)}
        style={{ marginBottom: 15 }}
      />

      <Modal
        visible={isOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <RNView style={styles.overlay}>
          <RNView style={[styles.card, styles.modalContent]}>
            <Text style={styles.cardTitle}>Select exercise</Text>
            <AntDesign
              name="close"
              onPress={() => setIsOpen(false)}
              size={20}
              color="gray"
              style={styles.closeButton}
            />

            <TextInput
              placeholder="Search..."
              value={search}
              onChangeText={setSearch}
              style={styles.input}
            />

            <FlatList
              data={filteredExercises}
              contentContainerStyle={{ gap: 20 }}
              renderItem={({ item }) => (
                <Pressable
                  onPress={async () => {
                    await onSelectExercise(item.name);
                    setIsOpen(false);
                  }}
                  style={{ gap: 3 }}
                >
                  <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
                  <Text style={{ color: 'gray' }}>{item.muscle}</Text>
                </Pressable>
              )}
            />
          </RNView>
        </RNView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000',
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
  },
});
