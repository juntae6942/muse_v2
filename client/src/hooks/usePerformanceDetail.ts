import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import {
  deleteLikePerformanceApi,
  getDetailPerformanceApi,
  getPerformanceLikedApi,
  postLikePerformanceApi,
  type PerformanceDetail,
} from '@/api/performanceApi';
import { getPublicReviewApi, type Review } from '@/api/reviewApi';

interface DetailState {
  status: 'loading' | 'ready' | 'error';
  performance: PerformanceDetail | null;
  liked: boolean | null; // null: 조회 실패
  reviews: Review[] | null; // null: 조회 실패
}

const LOADING: DetailState = { status: 'loading', performance: null, liked: null, reviews: null };

// 공연 정보만 필수. 찜 여부나 후기를 못 받아도 화면은 보여준다
const fetchDetail = async (id: string): Promise<DetailState> => {
  const [detail, liked, reviews] = await Promise.allSettled([
    getDetailPerformanceApi(id),
    getPerformanceLikedApi(id),
    getPublicReviewApi(id),
  ]);
  if (detail.status === 'rejected') {
    return { ...LOADING, status: 'error' };
  }
  return {
    status: 'ready',
    performance: detail.value.data,
    liked: liked.status === 'fulfilled' ? liked.value.data : null,
    reviews: reviews.status === 'fulfilled' ? reviews.value.data : null,
  };
};

export const usePerformanceDetail = (id: string) => {
  const [state, setState] = useState<DetailState>(LOADING);
  const [attempt, setAttempt] = useState(0);
  const likePending = useRef(false);

  useEffect(() => {
    let active = true;
    fetchDetail(id).then((next) => {
      if (active) setState(next);
    });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  const retry = useCallback(() => {
    setState(LOADING);
    setAttempt((value) => value + 1);
  }, []);

  // 먼저 화면에 반영하고, 요청이 실패하면 되돌린다
  const toggleLike = async () => {
    const { liked } = state;
    if (liked === null || likePending.current) return;
    likePending.current = true;
    setState((prev) => ({ ...prev, liked: !liked }));
    try {
      await (liked ? deleteLikePerformanceApi(id) : postLikePerformanceApi(id));
    } catch {
      setState((prev) => ({ ...prev, liked }));
      Alert.alert('찜하기에 실패했어요', '잠시 후 다시 시도해 주세요.');
    } finally {
      likePending.current = false;
    }
  };

  return { ...state, retry, toggleLike };
};
