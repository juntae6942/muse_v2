import Svg, { Path } from 'react-native-svg';

import { BLACK } from '@/constants/colors';

export function BackIcon() {
  return (
    <Svg width={10} height={17} viewBox="0 0 10 17" fill="none">
      <Path d="M9 15.5L1 8.5L9 1.5" stroke={BLACK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
