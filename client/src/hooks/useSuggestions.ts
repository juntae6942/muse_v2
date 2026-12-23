import { useEffect, useState } from 'react';

import { getSuggestionsApi } from '@/api/searchApi';

// 결과 검색(300ms)보다 먼저 보이도록 짧게 기다린다
const DEBOUNCE_MILLIS = 100;

export const useSuggestions = (keyword: string) => {
  const [result, setResult] = useState<{ keyword: string; terms: string[] }>({
    keyword: '',
    terms: [],
  });

  useEffect(() => {
    if (!keyword) return;
    let active = true;
    const timer = setTimeout(() => {
      getSuggestionsApi(keyword)
        .then(({ data }) => {
          if (active) setResult({ keyword, terms: data });
        })
        .catch(() => {});
    }, DEBOUNCE_MILLIS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [keyword]);

  if (!keyword) return [];
  // 다음 응답이 오기 전에는 이전 추천 중 지금 입력에도 맞는 것만 남겨 깜빡임을 줄인다
  const lower = keyword.toLowerCase();
  return result.terms.filter((term) => term.startsWith(lower) && term !== lower);
};
