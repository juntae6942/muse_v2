export const CURATION_FEED = {
  curation1: { title: '님의 취향에 딱 맞는 작품이에요' },
  popular: { title: '요즘 인기 있는 작품이에요' },
  curation2: { title: '지금 공연 중인 작품이에요' },
  upcoming: { title: '곧 막이 오르는 작품이에요' },
  curation3: { title: '여름에 보기 좋은 시원하고 재밌는 작품이에요 🌊' },
};

// 전체보기 화면의 제목
export const PERFORMANCE_LIST_TITLE = {
  recommend: '취향에 맞는 작품',
  popular: '인기 작품',
  current: '공연 중인 작품',
  upcoming: '개막 예정 작품',
};

export type PerformanceListKind = keyof typeof PERFORMANCE_LIST_TITLE;

export const GENRE_MAP: Record<string, string> = {
  CRIME: '범죄',
  FANTASY: '판타지',
  FAIRY_TALE: '동화',
  FAMILY: '가족극',
  ADVENTURE: '어드벤처',
  HEALING: '힐링극',
  ROMANCE: '로맨스',
  CHILD: '어린이뮤지컬',
  THRILLER: '스릴러',
  HISTORY: '시대극',
  DRAMA: '드라마',
  PHILOSOPHY: '철학',
  JAZZ: '재즈',
  HUMOR: '유머',
  COMEDY: '코미디',
  ROCK: '록',
  ACTION: '액션',
  OFFICE: '오피스',
  PARODY: '패러디',
  NON_VERBAL: '비언어극',
  PERFORMANCE: '퍼포먼스',
  ART: '아트',
  INTERACTIVE: '체험형',
  EMOTION: '감성',
  YOUTHFUL_GROWTH: '청춘성장',
  CABARET: '캬바레',
  FEMALE_ONLY: '여성전용',
  BAND_MUSICAL: '밴드뮤지컬',
  RELIGION: '종교',
  CLASSIC_NOVEL: '고전소설',
  TALK_CONCERT: '토크콘서트',
  ORIGINAL_OR_INTERNATIONAL: '오리지널/내한공연',
  CREATIVE_MUSICAL: '창작 뮤지컬',
  NUMBER_PERFORMANCE: '넘버별 퍼포먼스',
  ETC_MUSICAL: '기타 뮤지컬',
  LICENSE: '라이선스',
};

// 백엔드 GenreType 에 없어 저장할 수 없는 장르
const UNSUPPORTED_GENRES = [
  'ORIGINAL_OR_INTERNATIONAL',
  'CREATIVE_MUSICAL',
  'NUMBER_PERFORMANCE',
  'ETC_MUSICAL',
  'LICENSE',
];

export const SELECTABLE_GENRES = Object.entries(GENRE_MAP).filter(
  ([key]) => !UNSUPPORTED_GENRES.includes(key),
);
