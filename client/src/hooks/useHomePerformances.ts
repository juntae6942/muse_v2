import { useCallback, useEffect, useState } from 'react';

import {
  getRandomPerformanceApi,
  getRecommendPerformanceApi,
  type Performance,
} from '@/api/performanceApi';

type Status = 'loading' | 'ready' | 'error';

// 한쪽 API 가 실패해도 나머지 목록은 보여주고, 모두 실패했을 때만 에러로 처리
const fetchHome = async () => {
  const [recommend, random] = await Promise.allSettled([
    getRecommendPerformanceApi(),
    getRandomPerformanceApi(),
  ]);
  return {
    status: (recommend.status === 'rejected' && random.status === 'rejected'
      ? 'error'
      : 'ready') as Status,
    recommended: recommend.status === 'fulfilled' ? recommend.value.data : [],
    random: random.status === 'fulfilled' ? random.value.data : [],
  };
};

export const useHomePerformances = () => {
  const [home, setHome] = useState<{
    status: Status;
    recommended: Performance[];
    random: Performance[];
  }>({ status: 'loading', recommended: [], random: [] });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    fetchHome().then((next) => {
      if (active) setHome(next);
    });
    return () => {
      active = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setHome(await fetchHome());
    setRefreshing(false);
  }, []);

  return { ...home, refreshing, refresh };
};
