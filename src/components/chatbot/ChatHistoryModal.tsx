import Ionicons from '@expo/vector-icons/Ionicons';
import dayjs from 'dayjs';
import React from 'react';
import { Modal, View, Text, FlatList, Pressable, StyleSheet } from 'react-native';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useChat } from '@/store';
import { ChatSession } from '@/types/models';

type ChatHistoryModalProps = {
  isVisible: boolean;
  onClose: () => void;
};

export function ChatHistoryModal({ isVisible, onClose }: ChatHistoryModalProps) {
  const { chatSessions, loadChatSessions, setCurrentChatSession, deleteChatSession } = useChat();
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const handleSelectSession = async (sessionId: string) => {
    await setCurrentChatSession(sessionId);
    onClose();
  };

  const handleDeleteSession = async (sessionId: string) => {
    await deleteChatSession(sessionId);
    // Reload sessions to update the list
    await loadChatSessions();
  };

  const renderItem = ({ item }: { item: ChatSession }) => (
    <View style={[styles.sessionItem, { backgroundColor: theme.background, borderBottomColor: theme.tabIconDefault }]}>
      <Pressable onPress={() => handleSelectSession(item.id)} style={styles.sessionDetails}>
        <Text style={[styles.sessionTitle, { color: theme.text }]}>{item.title}</Text>
        <Text style={[styles.sessionDate, { color: theme.tabIconDefault }]}>{dayjs(item.createdAt).format('MMMM D, YYYY h:mm A')}</Text>
      </Pressable>
      <Pressable onPress={() => handleDeleteSession(item.id)} style={styles.deleteButton}>
        <Ionicons name="trash-outline" size={24} color="red" />
      </Pressable>
    </View>
  );

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={[styles.modalView, { backgroundColor: theme.background }]}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>Chat History</Text>
          <FlatList
            data={chatSessions}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            style={styles.sessionsList}
            contentContainerStyle={{ flexGrow: 1 }}
          />
          <Pressable
            style={[styles.closeButton, { backgroundColor: theme.tint }]}
            onPress={onClose}
          >
            <Text style={styles.textStyle}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    margin: 20,
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
  },
  sessionsList: {
    width: '100%',
  },
  sessionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
  },
  sessionDetails: {
    flex: 1,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  sessionDate: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 5,
  },
  closeButton: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    marginTop: 15,
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
