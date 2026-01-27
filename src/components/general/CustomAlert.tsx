import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';

import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';

import CustomButton from './CustomButton';

export type CustomAlertType = 'info' | 'success' | 'error' | 'confirm';

export type CustomAlertProps = {
  visible: boolean;
  title: string;
  message?: string;
  type?: CustomAlertType;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
};

export function CustomAlert({
  visible,
  title,
  message,
  type = 'info',
  confirmText = 'OK',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}: CustomAlertProps) {
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  const accent = type === 'error' ? '#c02626' : type === 'success' ? theme.tint : theme.tabIconDefault;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel || onConfirm}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.background }]}> 
          <View style={[styles.iconCircle, { backgroundColor: `${accent}22` }]}> 
            <View style={[styles.dot, { backgroundColor: accent }]} />
          </View>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          {message ? <Text style={[styles.message, { color: theme.text }]}>{message}</Text> : null}
          <View style={styles.actions}>
            {type === 'confirm' && (
              <TouchableOpacity style={styles.actionGhost} onPress={onCancel}>
                <Text style={[styles.ghostText, { color: theme.text }]}>{cancelText}</Text>
              </TouchableOpacity>
            )}
            <CustomButton
              title={confirmText}
              onPress={onConfirm}
              style={styles.actionButton}
              type={type === 'confirm' ? 'primary' : 'primary'}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 18,
    padding: 20,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
  },
  actionGhost: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'transparent',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#99999955',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
