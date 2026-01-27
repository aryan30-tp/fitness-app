import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Modal, StyleSheet } from 'react-native';

import Card from '@/components/general/Card';
import CustomButton from '@/components/general/CustomButton';
import { View, Text } from '@/components/general/Themed';

type ValidationAlertProps = {
  visible: boolean;
  title: string;
  errors: string[];
  onDismiss: () => void;
};

export default function ValidationAlert({
  visible,
  title,
  errors,
  onDismiss,
}: ValidationAlertProps) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <Card title={title} style={styles.alertCard}>
          <View style={styles.iconContainer}>
            <FontAwesome5 name="exclamation-circle" size={48} color="crimson" />
          </View>

          <Text style={styles.subtitle}>Please fix the following issues:</Text>

          <View style={styles.errorsList}>
            {errors.map((error, index) => (
              <View key={index} style={styles.errorItem}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ))}
          </View>

          <CustomButton
            title="Got it"
            onPress={onDismiss}
            style={{ marginTop: 20 }}
          />
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  alertCard: {
    width: '100%',
    maxWidth: 400,
    gap: 15,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    color: 'crimson',
  },
  errorsList: {
    gap: 10,
  },
  errorItem: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 16,
    color: 'crimson',
    fontWeight: 'bold',
    marginTop: 2,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    color: 'gray',
  },
});
