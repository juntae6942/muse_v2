// 백엔드(back/) API 경로. 기존 웹(front/src/constants/api.js)과 동일
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8080';

// 카카오 로그인 후 앱으로 돌아오는 딥링크. 백엔드 OauthController 의 값과 같아야 함
export const KAKAO_APP_REDIRECT_URI = 'musee://oauth/redirected/kakao';

export const USER_GENRE_URL = {
  genre: '/users/genre',
  onboarding: '/users/genre/onboarding',
};

export const PERFORMANCE_URL = {
  performance: '/performances',
  detail: (performanceId: number | string) => `/performances/${performanceId}`,
  state: '/performances/state',
  random: '/performances/random',
  recommend: '/performances/recommend',
  popular: '/performances/popular',
  upcoming: '/performances/upcoming',
  like: (performanceId: number | string) => `/performances/${performanceId}/like`,
  myLike: '/performances/like',
  poster: (performanceId: number | string) => `/performances/poster/${performanceId}`,
  search: '/performances/search',
  custom: '/performances/custom',
};

// 연관 검색어
export const SEARCH_URL = {
  suggestions: '/search/suggestions',
  terms: '/search/terms',
};

export const REVIEW_URL = {
  review: '/reviews',
  public: (performanceId: number | string) => `/reviews/public/${performanceId}`,
  private: (performanceId: number | string) => `/reviews/private/${performanceId}`,
};

export const AUTH_URL = {
  kakao: '/oauth/login/kakao',
  userInfo: '/oauth/mypage',
  nickname: (nickname: string) => `/oauth/username?username=${encodeURIComponent(nickname)}`,
  deleteUser: '/oauth/user',
};

export const TICKET_BOOK_URL = {
  ticketBooks: '/ticketBooks',
  detail: (ticketBookId: number | string) => `/ticketBooks/${ticketBookId}`,
  month: '/ticketBooks/month',
  date: '/ticketBooks/date',
  share: '/ticketBooks/share',
  getShare: (identifier: string) => `/ticketBooks/share/${identifier}`,
};

export const PHOTO_URL = {
  upload: '/photos',
};

export const GENRE_URL = {
  genre: '/genre',
};

export const ACTOR_URL = {
  actor: '/actors',
};
