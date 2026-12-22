import { PERFORMANCE_URL, USER_GENRE_URL } from '@/constants/api';
import type { PerformanceListKind } from '@/constants/content';

import { authorizedImageSource, del, get, post } from './base';

// 백엔드 PerformanceResponse 중 화면에서 쓰는 필드
export interface Performance {
  id: number;
  performanceName: string;
  startDate: string;
  endDate: string;
  venue: string;
}

export interface PerformanceDetail extends Performance {
  performanceTime: string | null;
  limitAge: string | null;
  castMembers: { name: string }[];
  entertainment: string | null;
}

export const getPopularPerformanceApi = () => get<Performance[]>(PERFORMANCE_URL.popular);
export const getUpcomingPerformanceApi = () => get<Performance[]>(PERFORMANCE_URL.upcoming);
export const getRecommendPerformanceApi = () => get<Performance[]>(PERFORMANCE_URL.recommend);
export const getRandomPerformanceApi = () => get<Performance[]>(PERFORMANCE_URL.random);

// 전체보기는 page(0부터)를 보내 이어서 받는다. 한 페이지 크기는 백엔드 PerformanceService 와 같아야 함
export const PERFORMANCE_PAGE_SIZE = 20;
const getPage = (url: string) => (page: number) => get<Performance[]>(url, { params: { page } });
export const getPerformancePageApi: Record<PerformanceListKind, ReturnType<typeof getPage>> = {
  recommend: getPage(PERFORMANCE_URL.recommend),
  popular: getPage(PERFORMANCE_URL.popular),
  current: getPage(PERFORMANCE_URL.state),
  upcoming: getPage(PERFORMANCE_URL.upcoming),
};

export const getCustomPerformanceApi = () => get(PERFORMANCE_URL.custom);
export const getDetailPerformanceApi = (performanceId: number | string) =>
  get<PerformanceDetail>(PERFORMANCE_URL.detail(performanceId));

export const getPerformanceLikedApi = (performanceId: number | string) =>
  get<boolean>(PERFORMANCE_URL.like(performanceId));
export const postLikePerformanceApi = (performanceId: number | string) =>
  post(PERFORMANCE_URL.like(performanceId));
export const deleteLikePerformanceApi = (performanceId: number | string) =>
  del(PERFORMANCE_URL.like(performanceId));
export const getMyLikePerformanceApi = () => get<Performance[]>(PERFORMANCE_URL.myLike);

export const getPosterSource = (performanceId: number | string) =>
  authorizedImageSource(PERFORMANCE_URL.poster(performanceId));

export const getSearchPerformanceApi = (search: string) =>
  get<Performance[]>(PERFORMANCE_URL.search, { params: { search } });

// 좋아하는 장르(GENRE_MAP 의 키)를 순서대로 최대 3개
export const getFavoriteGenresApi = () => get<string[]>(USER_GENRE_URL.genre);
export const getOnboardingPerformanceApi = () => get<Performance[]>(USER_GENRE_URL.onboarding);
export const postOnboardingPerformanceApi = (data: { username: string; performanceIds: number[] }) =>
  post(USER_GENRE_URL.onboarding, data);
