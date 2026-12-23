import { SEARCH_URL } from '@/constants/api';

import { get, post } from './base';

export const getSuggestionsApi = (prefix: string) =>
  get<string[]>(SEARCH_URL.suggestions, { params: { prefix } });

// 저장에 실패해도 검색에는 영향이 없으므로 무시한다
export const recordSearchTerm = (term: string) => {
  post(SEARCH_URL.terms, { term }).catch(() => {});
};
