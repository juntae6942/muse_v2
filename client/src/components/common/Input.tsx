import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { BLACK, GRAY1, GRAY3 } from '@/constants/colors';
import { FONT_FAMILY } from '@/constants/typography';

export function Input({ style, ...rest }: TextInputProps) {
  return <TextInput placeholderTextColor={GRAY3} style={[styles.input, style]} {...rest} />;
}

const styles = StyleSheet.create({
  input: {
    width: '100%',
    height: 44,
    borderWidth: 1,
    borderColor: GRAY1,
    borderRadius: 24,
    paddingHorizontal: 19,
    fontFamily: FONT_FAMILY.LIGHT,
    fontSize: 14,
    color: BLACK,
  },
});
