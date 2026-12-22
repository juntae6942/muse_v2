import { REVIEW_URL } from '@/constants/api';

import { get } from './base';

export interface Review {
  username: string | null;
  content: string | null;
  star: number | null;
  castMembers: string | null; // "배우1, 배우2" 형태의 문자열
}

export const getPublicReviewApi = (performanceId: number | string) =>
  get<Review[]>(REVIEW_URL.public(performanceId));
export const getPrivateReviewApi = (performanceId: number | string) =>
  get<Review[]>(REVIEW_URL.private(performanceId));
