import { useCallback, useEffect, useState } from 'react';

import {
  getOnboardingPerformanceApi,
  postOnboardingPerformanceApi,
  type Performance,
} from '@/api/performanceApi';
import { setName } from '@/store/slices/userSlice';
import { useAppDispatch, useAppSelector } from '@/store/store';

const PAGE_SIZE = 15;
const PICKS_PER_PAGE = 4;

export type OnboardingStep = 'nickname' | 'type' | 'pick1' | 'pick2' | 'saving' | 'done';

// 웹 hooks/OnboardingHooks.js
export const useOnboarding = () => {
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<OnboardingStep>('nickname');
  const [nickname, setNickname] = useState(useAppSelector((state) => state.user.value.username));
  const [viewerType, setViewerType] = useState<number | null>(null);
  const [performances, setPerformances] = useState<Performance[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [picks, setPicks] = useState<number[][]>([[], []]);

  const load = useCallback(
    () =>
      getOnboardingPerformanceApi()
        .then(({ data }) => setPerformances(data))
        .catch(() => setLoadFailed(true)),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  const retryLoad = () => {
    setLoadFailed(false);
    load();
  };

  const page = step === 'pick2' ? 1 : 0;
  const pagePerformances = performances?.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) ?? [];
  // 보여줄 공연이 4개보다 적으면 있는 만큼만 고르면 된다
  const required = Math.min(PICKS_PER_PAGE, pagePerformances.length);

  const togglePick = (id: number) =>
    setPicks((current) =>
      current.map((ids, index) => {
        if (index !== page) return ids;
        if (ids.includes(id)) return ids.filter((picked) => picked !== id);
        return ids.length < PICKS_PER_PAGE ? [...ids, id] : ids;
      }),
    );

  const save = async () => {
    setStep('saving');
    setSaveFailed(false);
    try {
      const username = nickname.trim();
      await postOnboardingPerformanceApi({ username, performanceIds: picks.flat() });
      dispatch(setName(username));
      setStep('done');
    } catch {
      setSaveFailed(true);
    }
  };

  return {
    step,
    setStep,
    nickname,
    setNickname,
    viewerType,
    setViewerType,
    loading: performances === null,
    loadFailed,
    retryLoad,
    pagePerformances,
    picked: picks[page],
    required,
    togglePick,
    save,
    saveFailed,
  };
};
