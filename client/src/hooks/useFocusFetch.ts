import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

// 화면에 들어올 때마다 다시 불러온다 (다른 화면에서 바꾼 내용 반영).
// 이미 보여주던 내용이 있으면 다시 불러오기에 실패해도 그대로 둔다
export const useFocusFetch = <T>(fetcher: () => Promise<{ data: T }>) => {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      fetcher()
        .then((response) => {
          if (!active) return;
          setData(response.data);
          setFailed(false);
        })
        .catch(() => {
          if (active) setFailed(true);
        });
      return () => {
        active = false;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps -- attempt 가 바뀌면 다시 불러온다
    }, [fetcher, attempt]),
  );

  const retry = () => {
    setFailed(false);
    setAttempt((value) => value + 1);
  };

  return { data, failed: failed && data === null, retry };
};
