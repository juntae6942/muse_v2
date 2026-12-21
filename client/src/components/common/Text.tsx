import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { BLACK } from '@/constants/colors';
import { fontOf, type FontWeight, FONT_FAMILY } from '@/constants/typography';

// 웹의 styled <Text $size $weight $color> 를 RN 으로 옮긴 기본 텍스트
export interface TextProps extends RNTextProps {
  size?: number;
  weight?: FontWeight;
  color?: string;
  logo?: boolean;
}

export function Text({ size = 14, weight = 'LIGHT', color = BLACK, logo, style, ...rest }: TextProps) {
  return (
    <RNText
      style={[
        logo ? { fontFamily: FONT_FAMILY.LOGO } : fontOf(weight),
        { fontSize: size, color },
        style,
      ]}
      {...rest}
    />
  );
}
