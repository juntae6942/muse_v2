import { useEffect, useState } from 'react';

import {
  getPopularPerformanceApi,
  getSearchPerformanceApi,
  type Performance,
} from '@/api/performanceApi';

const DEBOUNCE_MILLIS = 300;

interface Result {
  request: string; // 어떤 요청의 결과인지. 지금 요청과 다르면 아직 검색 중
  performances: Performance[] | null; // null: 검색 실패
}

// 입력을 멈추면 자동으로 검색한다. 늦게 도착한 이전 검색 결과는 버린다
export const useSearch = () => {
  const [text, setText] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [popular, setPopular] = useState<Performance[]>([]);

  const keyword = text.trim();
  const request = `${attempt}:${keyword}`;

  useEffect(() => {
    if (!keyword) return;
    let active = true;
    const timer = setTimeout(() => {
      getSearchPerformanceApi(keyword)
        .then(({ data }) => data)
        .catch(() => null)
        .then((performances) => {
          if (active) setResult({ request, performances });
        });
    }, DEBOUNCE_MILLIS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [keyword, request]);

  // 인기 작품은 부가 정보라 실패하면 보여주지 않는다
  useEffect(() => {
    let active = true;
    getPopularPerformanceApi()
      .then(({ data }) => {
        if (active) setPopular(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const searching = result?.request !== request;

  return {
    text,
    setText,
    keyword,
    popular,
    status: searching ? 'loading' : result.performances ? 'ready' : 'error',
    performances: result?.performances ?? [],
    retry: () => setAttempt((value) => value + 1),
  } as const;
};
