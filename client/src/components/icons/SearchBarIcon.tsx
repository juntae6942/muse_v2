import Svg, { Path } from 'react-native-svg';

import { GRAY4 } from '@/constants/colors';

export function SearchBarIcon() {
  return (
    <Svg width={19} height={16} viewBox="0 0 19 16" fill="none">
      <Path
        d="M8.45445 12.6667C11.7231 12.6667 14.3729 10.2789 14.3729 7.33333C14.3729 4.38781 11.7231 2 8.45445 2C5.18575 2 2.53595 4.38781 2.53595 7.33333C2.53595 10.2789 5.18575 12.6667 8.45445 12.6667Z"
        stroke={GRAY4}
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M15.8529 14.0003L12.6347 11.1003"
        stroke={GRAY4}
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
