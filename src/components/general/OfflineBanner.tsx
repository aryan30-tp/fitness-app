import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';

import { useIsOnline } from '@/utils/offline';

export function OfflineBanner() {
  const isOnline = useIsOnline();

  if (isOnline) return null;

  return (
    <View
      style={{
        backgroundColor: '#FF6347',
        paddingVertical: 8,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <Ionicons name="wifi-outline" size={16} color="white" />
      <Text style={{ color: 'white', fontSize: 14, fontWeight: '500' }}>
        No internet connection
      </Text>
    </View>
  );
}
