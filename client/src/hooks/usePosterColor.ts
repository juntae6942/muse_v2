import { useEffect, useState } from 'react';

import { GRAY3, NAVY } from '@/constants/colors';
import { getPosterColor, type PosterColor } from '@/utils/posterColor';

const LOADING: PosterColor = { color: GRAY3, light: true };
const FALLBACK: PosterColor = { color: NAVY, light: false };

// 포스터 대표색. 구하는 동안은 회색, 구하지 못하면 남색
export const usePosterColor = (performanceId: number): PosterColor => {
  const [result, setResult] = useState<{ performanceId: number; value: PosterColor } | null>(null);

  useEffect(() => {
    let active = true;
    getPosterColor(performanceId)
      .catch(() => FALLBACK)
      .then((value) => {
        if (active) setResult({ performanceId, value });
      });
    return () => {
      active = false;
    };
  }, [performanceId]);

  return result?.performanceId === performanceId ? result.value : LOADING;
};
