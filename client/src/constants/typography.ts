import type { TextStyle } from 'react-native';

// 폰트 패밀리 이름은 src/app/_layout.tsx 의 useFonts 키와 일치해야 함
export const FONT_FAMILY = {
  LIGHT: 'Pretendard-Regular',
  MEDIUM: 'Pretendard-Medium',
  SEMIBOLD: 'Pretendard-SemiBold',
  BOLD: 'Pretendard-Bold',
  LOGO: 'Lobster_400Regular',
  DISPLAY: 'Unbounded_500Medium',
} as const;

export type FontWeight = 'LIGHT' | 'MEDIUM' | 'SEMIBOLD' | 'BOLD';

// RN 에서는 커스텀 폰트의 굵기를 fontWeight 가 아닌 패밀리로 지정해야 함
export const fontOf = (weight: FontWeight = 'LIGHT'): TextStyle => ({
  fontFamily: FONT_FAMILY[weight],
});
