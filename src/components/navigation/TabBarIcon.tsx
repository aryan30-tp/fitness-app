import Ionicons from '@expo/vector-icons/Ionicons';
import { type ComponentProps } from 'react';

type TabBarIconProps = ComponentProps<typeof Ionicons> & {
  name: ComponentProps<typeof Ionicons>['name'];
  color: string;
};

export function TabBarIcon(props: TabBarIconProps) {
  return <Ionicons size={28} style={{ marginBottom: -3 }} {...props} />;
}
