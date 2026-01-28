import React, { useState, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/Colors';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import CustomButton from '@/components/general/CustomButton';
import { CustomAlert, CustomAlertType } from '@/components/general/CustomAlert';

type SaveTemplateModalProps = {
  visible: boolean;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
};

export function SaveTemplateModal({ visible, onClose, onSave }: SaveTemplateModalProps) {
  const [templateName, setTemplateName] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ visible: boolean; title: string; message: string; type: CustomAlertType }>({ 
    visible: false, 
    title: '', 
    message: '', 
    type: 'info'
  });
  const colorScheme = usePreferredColorScheme();
  const theme = Colors[colorScheme];

  // Reset state when modal closes
  useEffect(() => {
    if (!visible) {
      setTemplateName('');
      setLoading(false);
      setAlert({ visible: false, title: '', message: '', type: 'info' });
    }
  }, [visible]);

  const handleSave = async () => {
    if (!templateName.trim()) {
      setAlert({
        visible: true,
        title: 'Template Name Required',
        message: 'Please enter a name for your template',
        type: 'error'
      });
      return;
    }

    try {
      setLoading(true);
      await onSave(templateName.trim());
      setAlert({
        visible: true,
        title: 'Template Saved',
        message: `"${templateName}" saved successfully!`,
        type: 'success'
      });
      setTimeout(() => {
        setTemplateName('');
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Failed to save template:', error);
      setAlert({
        visible: true,
        title: 'Error',
        message: 'Failed to save template. Please try again.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal visible={visible} transparent animationType="fade">
        <View style={styles.overlay}>
          <KeyboardAvoidingView 
            behavior="height"
            style={styles.keyboardView}
          >
            <Pressable style={styles.overlayPressable} onPress={onClose}>
              <Pressable style={[styles.modal, { backgroundColor: theme.background }]} onPress={(e) => e.stopPropagation()}>
                {/* Close Button */}
                <Pressable onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={theme.text} />
                </Pressable>

                {/* Header */}
                <View style={styles.header}>
                  <Ionicons name="save" size={32} color={theme.tint} style={{ marginBottom: 12 }} />
                  <Text style={[styles.title, { color: theme.text }]}>Save as Template</Text>
                  <Text style={[styles.subtitle, { color: theme.tabIconDefault }]}>
                    Give your workout a name to reuse it later
                  </Text>
                </View>

                {/* Input */}
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colorScheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                      color: theme.text,
                      borderColor: theme.tabIconDefault
                    }
                  ]}
                  placeholder="e.g., Upper Body Push, Leg Day"
                  placeholderTextColor={theme.tabIconDefault}
                  value={templateName}
                  onChangeText={setTemplateName}
                  maxLength={50}
                  editable={!loading}
                  autoFocus={false}
                />

                {/* Character count */}
                <Text style={[styles.charCount, { color: theme.tabIconDefault }]}>
                  {templateName.length}/50
                </Text>

                {/* Buttons */}
                <View style={styles.buttonContainer}>
                  <CustomButton
                    title="Cancel"
                    onPress={onClose}
                    type="link"
                    style={{ flex: 1 }}
                    disabled={loading}
                  />
                  <View style={{ width: 12 }} />
                  <Pressable
                    onPress={handleSave}
                    disabled={loading || !templateName.trim()}
                    style={[
                      styles.saveButton,
                  {
                    backgroundColor: (loading || !templateName.trim()) ? theme.tabIconDefault : theme.tint,
                    opacity: (loading || !templateName.trim()) ? 0.5 : 1
                  }
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Template</Text>
                )}
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
      </View>
      </Modal>

      <CustomAlert
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onConfirm={() => setAlert({ ...alert, visible: false })}
        onCancel={() => setAlert({ ...alert, visible: false })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  keyboardView: {
    flex: 1,
  },
  overlayPressable: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    fontSize: 16,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
