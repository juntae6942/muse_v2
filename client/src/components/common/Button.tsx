import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { GRAY2, NAVY, WHITE } from '@/constants/colors';

import { Text } from './Text';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  backgroundColor?: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  backgroundColor = NAVY,
  color = WHITE,
  size = 16,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: disabled ? GRAY2 : backgroundColor, opacity: pressed ? 0.8 : 1 },
        style,
      ]}
      {...rest}>
      <Text size={size} weight="SEMIBOLD" color={color}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
