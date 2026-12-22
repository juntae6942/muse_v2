import { useCallback } from 'react';

import {
  getShareApi,
  getTicketBookDetailApi,
  getTicketBooksApi,
  type SharedTicketBooks,
  type TicketBook,
} from '@/api/ticketBookApi';
import { parseViewDate } from '@/utils/date';

import { useFocusFetch } from './useFocusFetch';

// 최근에 본 공연부터
export const sortByViewDate = (ticketBooks: TicketBook[]) =>
  [...ticketBooks].sort(
    (a, b) => parseViewDate(b.viewDate).getTime() - parseViewDate(a.viewDate).getTime(),
  );

export const useTicketBooks = () => useFocusFetch<TicketBook[]>(getTicketBooksApi);

export const useTicketBook = (id: string) =>
  useFocusFetch<TicketBook>(useCallback(() => getTicketBookDetailApi(id), [id]));

export const useSharedTicketBooks = (identifier: string) =>
  useFocusFetch<SharedTicketBooks>(useCallback(() => getShareApi(identifier), [identifier]));
