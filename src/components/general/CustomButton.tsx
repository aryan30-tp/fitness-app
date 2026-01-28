import { LinearGradient } from 'expo-linear-gradient';
import { ComponentProps, forwardRef, ReactNode } from 'react';
import {
  StyleSheet,
  View,
  StyleProp,
  ViewStyle,
  Pressable,
  ColorValue,
} from 'react-native';

import { Text, useThemeColor } from '@/components/general/Themed';
import { usePreferredColorScheme } from '@/hooks/usePreferredColorScheme';
import { useHapticPress } from '@/hooks/useHapticPress';

type CustomButton = {
  rightIcon?: ReactNode;
  title: string;
  style?: StyleProp<ViewStyle>;
  type?: 'primary' | 'outline' | 'link';
  color?: string;
  disabled?: boolean;
} & ComponentProps<typeof Pressable>;

const CustomButton = forwardRef<View, CustomButton>(
  (
    { rightIcon, title, style, type = 'primary', color, disabled, onPress, ...pressableProps },
    ref
  ) => {
    const themeColor = useThemeColor({}, 'tint');
    const tint = color || themeColor;
    const colorScheme = usePreferredColorScheme();
    const hapticPress = useHapticPress(() => onPress && (onPress as any)());

    const getGradientColors = (): [ColorValue, ColorValue] => {
      if (colorScheme === 'dark') {
        return [tint, '#FF8C42']; // Orange gradient for dark theme
      }
      return [tint, '#1B8A16']; // Forest green gradient for light theme
    };

    return (
      <Pressable
        ref={ref}
        {...pressableProps}
        onPress={disabled ? undefined : hapticPress}
        disabled={disabled}
        style={[
          styles.button,
          disabled && { opacity: 0.6 },
          type === 'outline' && { borderColor: tint, borderWidth: 2 },
          type === 'link' && { backgroundColor: 'transparent' },
          style,
        ]}
      >
        {type === 'primary' ? (
          <LinearGradient
            colors={getGradientColors()}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
        ) : null}
        <Text
          style={[
            styles.buttonText,
            type === 'outline' && { color: tint },
            type === 'link' && { color: tint },
          ]}
        >
          {title}
        </Text>
        <View style={styles.rightIconContainer}>{rightIcon}</View>
      </Pressable>
    );
  }
);

const styles = StyleSheet.create({
  button: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    width: '100%',
    overflow: 'hidden',
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  rightIconContainer: {
    position: 'absolute',
    right: 20,
  },
});

export default CustomButton;
