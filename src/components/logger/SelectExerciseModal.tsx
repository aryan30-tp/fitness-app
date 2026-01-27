import AntDesign from '@expo/vector-icons/AntDesign';
import { useEffect, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Switch, KeyboardAvoidingView, Platform } from 'react-native';

import { CustomAlert } from '@/components/general/CustomAlert';
import CustomButton from '@/components/general/CustomButton';
import { Text, TextInput, View } from '@/components/general/Themed';
import exercises from '@/data/exercises';
import { getAllCustomExercises, saveCustomExercise, CustomExercise } from '@/db/customExercises';
import { getAllCustomMuscleGroups, saveCustomMuscleGroup, CustomMuscleGroup } from '@/db/customMuscleGroups';

type SelectExerciseModal = {
  onSelectExercise: (name: string) => Promise<void>;
};

function SelectExerciseModal({ onSelectExercise }: SelectExerciseModal) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [customExercises, setCustomExercises] = useState<CustomExercise[]>([]);
  const [customMuscleGroups, setCustomMuscleGroups] = useState<CustomMuscleGroup[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState('');
  const [showMuscleDropdown, setShowMuscleDropdown] = useState(false);
  const [addingMuscle, setAddingMuscle] = useState(false);
  const [newMuscleInput, setNewMuscleInput] = useState('');
  const [requiresWeight, setRequiresWeight] = useState(true);
  const [usesTime, setUsesTime] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'info' | 'error' | 'success'>('info');

  const loadExercises = async () => {
    const saved = await getAllCustomExercises();
    setCustomExercises(saved);
  };

  const loadMuscleGroups = async () => {
    const saved = await getAllCustomMuscleGroups();
    setCustomMuscleGroups(saved);
  };

  useEffect(() => {
    if (isOpen) {
      loadExercises();
      loadMuscleGroups();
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

  const muscleOptions = Array.from(
    new Set([
      ...exercises.map((e) => e.muscle),
      ...customMuscleGroups.map((m) => m.name),
    ])
  ).sort((a, b) => a.localeCompare(b));

  useEffect(() => {
    if (!selectedMuscle && muscleOptions.length > 0) {
      setSelectedMuscle(muscleOptions[0]);
    }
  }, [muscleOptions, selectedMuscle]);

  const handleSaveCustom = async () => {
    const trimmedName = newName.trim();
    if (!trimmedName) {
      setAlertTitle('Error');
      setAlertMessage('Please enter an exercise name.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }

    if (!selectedMuscle.trim()) {
      setAlertTitle('Error');
      setAlertMessage('Please select a muscle group.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }
    
    if (!/[a-zA-Z0-9]/.test(trimmedName)) {
      setAlertTitle('Error');
      setAlertMessage('Exercise name must contain at least one letter or number.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }

    const nameExists = allExercises.some(
      (ex) => ex.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (nameExists) {
      setAlertTitle('Error');
      setAlertMessage('An exercise with this name already exists.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }
    
    try {
      const id = Date.now().toString();
      await saveCustomExercise(id, trimmedName, selectedMuscle.trim(), requiresWeight, usesTime);
      await loadExercises();
      await onSelectExercise(trimmedName);
      setShowCreate(false);
      setNewName('');
      setSelectedMuscle('');
      setRequiresWeight(true);
      setUsesTime(false);
      setSearch('');
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to save custom exercise:', error);
      setAlertTitle('Error');
      setAlertMessage('Failed to save custom exercise. Please try again.');
      setAlertType('error');
      setAlertVisible(true);
    }
  };

  const handleAddMuscleGroup = async () => {
    const trimmed = newMuscleInput.trim();
    if (!trimmed) {
      setAlertTitle('Error');
      setAlertMessage('Please enter a muscle group name.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }
    const exists = muscleOptions.some(
      (m) => m.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setAlertTitle('Error');
      setAlertMessage('This muscle group already exists.');
      setAlertType('error');
      setAlertVisible(true);
      return;
    }
    try {
      const id = Date.now().toString();
      await saveCustomMuscleGroup(id, trimmed);
      await loadMuscleGroups();
      setSelectedMuscle(trimmed);
      setAddingMuscle(false);
      setNewMuscleInput('');
    } catch (error) {
      console.error('Failed to save muscle group:', error);
      setAlertTitle('Error');
      setAlertMessage('Failed to save muscle group. Please try again.');
      setAlertType('error');
      setAlertVisible(true);
    }
  };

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
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '90%' }}
          >
            <View style={[styles.card, styles.modalContent]}>
            <Text style={styles.cardTitle}>Select exercise</Text>
            <AntDesign
              name="close"
              onPress={() => {
                setIsOpen(false);
                setShowCreate(false);
                setSearch('');
                setShowMuscleDropdown(false);
                setAddingMuscle(false);
                setNewMuscleInput('');
                setSelectedMuscle('');
              }}
              size={20}
              color="gray"
              style={styles.closeButton}
            />

            {!showCreate && (
              <TextInput
                placeholder="Search..."
                placeholderTextColor="#999"
                value={search}
                onChangeText={setSearch}
                maxLength={100}
                style={styles.input}
              />
            )}

            {!showCreate ? (
              <>
                <FlatList
                  data={allExercises.filter((exercise) =>
                    exercise.name.toLowerCase().includes(search.toLowerCase())
                  )}
                  contentContainerStyle={{ gap: 20, paddingBottom: 20 }}
                  keyExtractor={(item) => item.name}
                  renderItem={({ item }) => (
                    <Pressable
                      onPress={async () => {
                        if (isSelecting) return;
                        setIsSelecting(true);
                        try {
                          await onSelectExercise(item.name);
                          setIsOpen(false);
                          setShowCreate(false);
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
                      }}
                      disabled={isSelecting}
                      style={{ gap: 3, opacity: isSelecting ? 0.5 : 1 }}
                    >
                      <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
                      <Text style={{ color: 'gray' }}>{(item as any)?.muscle || 'Custom'}</Text>
                    </Pressable>
                  )}
                />
                
                <CustomButton 
                  title="+ Add custom exercise" 
                  onPress={() => {
                    setShowCreate(true);
                    setSearch('');
                    setShowMuscleDropdown(false);
                    setAddingMuscle(false);
                    setNewMuscleInput('');
                    if (muscleOptions.length > 0) {
                      setSelectedMuscle(muscleOptions[0]);
                    }
                  }} 
                  style={{ marginTop: 10 }} 
                />
              </>
            ) : (
              <View style={{ marginTop: 10, gap: 10 }}>
                <Text style={{ fontWeight: 'bold' }}>Add custom exercise</Text>
                <TextInput
                  placeholder="Exercise name"
                  placeholderTextColor="#999"
                  value={newName}
                  onChangeText={setNewName}
                  maxLength={100}
                  style={styles.input}
                />

                <Text style={{ fontWeight: '600' }}>Muscle group</Text>
                {!addingMuscle && (
                  <>
                    <Pressable
                      onPress={() => setShowMuscleDropdown((prev) => !prev)}
                      style={[styles.input, { justifyContent: 'center', minHeight: 44 }]}
                    >
                      <Text style={{ color: selectedMuscle ? undefined : '#999' }}>
                        {selectedMuscle || 'Select muscle group'}
                      </Text>
                    </Pressable>
                    {showMuscleDropdown && (
                      <View style={{ maxHeight: 180 }}>
                        <FlatList
                          data={muscleOptions}
                          keyExtractor={(item) => item}
                          contentContainerStyle={{ gap: 12, paddingVertical: 8 }}
                          renderItem={({ item }) => (
                            <Pressable
                              onPress={() => {
                                setSelectedMuscle(item);
                                setShowMuscleDropdown(false);
                              }}
                              style={{ paddingVertical: 6 }}
                            >
                              <Text style={{ fontWeight: item === selectedMuscle ? 'bold' : 'normal' }}>{item}</Text>
                            </Pressable>
                          )}
                        />
                      </View>
                    )}
                    <CustomButton
                      title="+ Add muscle group"
                      onPress={() => {
                        setAddingMuscle(true);
                        setShowMuscleDropdown(false);
                        setNewMuscleInput('');
                      }}
                      type="link"
                      style={{ alignSelf: 'flex-start' }}
                    />
                  </>
                )}

                {addingMuscle && (
                  <View style={{ gap: 10 }}>
                    <TextInput
                      placeholder="New muscle group"
                      placeholderTextColor="#999"
                      value={newMuscleInput}
                      onChangeText={setNewMuscleInput}
                      maxLength={50}
                      style={styles.input}
                    />
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <CustomButton
                        title="Cancel"
                        type="link"
                        onPress={() => {
                          setAddingMuscle(false);
                          setNewMuscleInput('');
                        }}
                        style={{ flex: 1 }}
                      />
                      <CustomButton
                        title="Save muscle"
                        onPress={handleAddMuscleGroup}
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                )}

                <View style={styles.toggleRow}>
                  <Text>Include weight column?</Text>
                  <Switch value={requiresWeight} onValueChange={setRequiresWeight} />
                </View>
                <View style={styles.toggleRow}>
                  <Text>Use time instead of reps?</Text>
                  <Switch value={usesTime} onValueChange={setUsesTime} />
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <CustomButton 
                    title="Cancel" 
                    onPress={() => {
                      setShowCreate(false);
                      setNewName('');
                      setSelectedMuscle('');
                      setRequiresWeight(true);
                      setUsesTime(false);
                      setAddingMuscle(false);
                      setNewMuscleInput('');
                    }} 
                    style={{ flex: 1 }} 
                    type="link" 
                  />
                  <CustomButton 
                    title="Save" 
                    onPress={handleSaveCustom} 
                    style={{ flex: 1 }} 
                  />
                </View>
              </View>
            )}
          </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
      
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        confirmText="OK"
        onConfirm={() => setAlertVisible(false)}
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
