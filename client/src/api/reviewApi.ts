import { REVIEW_URL } from '@/constants/api';

import { get } from './base';

export const getPublicReviewApi = (performanceId: number | string) =>
  get(REVIEW_URL.public(performanceId));
export const getPrivateReviewApi = (performanceId: number | string) =>
  get(REVIEW_URL.private(performanceId));
