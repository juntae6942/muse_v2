import { useCallback, useEffect, useRef, useState } from 'react';

import {
  getPerformancePageApi,
  PERFORMANCE_PAGE_SIZE,
  type Performance,
} from '@/api/performanceApi';
import type { PerformanceListKind } from '@/constants/content';

// 목록 끝에 닿을 때마다 다음 페이지를 이어 붙인다
export const usePerformancePages = (kind: PerformanceListKind) => {
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'end'>('loading');
  const nextPage = useRef(0);
  const loading = useRef(false);

  const load = useCallback(async () => {
    if (loading.current) return;
    loading.current = true;
    try {
      const { data } = await getPerformancePageApi[kind](nextPage.current);
      nextPage.current += 1;
      // 그사이 순위가 바뀌면 앞 페이지의 공연이 다시 올 수 있어 겹치는 것은 뺀다
      setPerformances((current) => {
        const ids = new Set(current.map(({ id }) => id));
        return [...current, ...data.filter(({ id }) => !ids.has(id))];
      });
      setStatus(data.length < PERFORMANCE_PAGE_SIZE ? 'end' : 'ready');
    } catch {
      setStatus('error');
    } finally {
      loading.current = false;
    }
  }, [kind]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    performances,
    status,
    loadMore: () => {
      if (status === 'ready') load();
    },
    retry: () => {
      setStatus('loading');
      load();
    },
  };
};
