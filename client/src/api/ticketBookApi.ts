import { GENRE_URL, TICKET_BOOK_URL } from '@/constants/api';

import { del, get, patch, post } from './base';

export interface TicketBook {
  id: number;
  viewDate: string; // '2026-12-22 PM 07:30'
  venue: string | null;
  photos: { url: string }[];
  reviewResponse: {
    content: string | null;
    star: number | null;
    visible: boolean | null;
    castMembers: string | null; // '배우1, 배우2'
  };
  performanceName: string;
  performanceId: number;
}

export interface SharedTicketBooks {
  username: string;
  ticketBooks: TicketBook[]; // 공개한 티켓북만
}

export interface TicketBookRequest {
  performanceId: number;
  viewDate: string; // '2026-12-22T19:30:00'
  castMembers: string;
  content: string;
  star: number;
  visible: boolean;
  photos: string[];
}

export const getTicketBooksApi = () => get<TicketBook[]>(TICKET_BOOK_URL.ticketBooks);
export const postTicketBookApi = (data: TicketBookRequest) =>
  post<number>(TICKET_BOOK_URL.ticketBooks, data);

export const postGenreApi = (genres: string[], performanceId: number) =>
  post(GENRE_URL.genre, { genres, performanceId });

export const getTicketBookDetailApi = (ticketBookId: number | string) =>
  get<TicketBook>(TICKET_BOOK_URL.detail(ticketBookId));
export const updateTicketBookApi = (ticketBookId: number | string, data: TicketBookRequest) =>
  patch(TICKET_BOOK_URL.detail(ticketBookId), data);
export const deleteTicketBookApi = (ticketBookId: number | string) =>
  del(TICKET_BOOK_URL.detail(ticketBookId));

export const getMonthTicketBooksApi = (year: number, month: number) =>
  get(TICKET_BOOK_URL.month, { params: { year, month } });

// 공유 링크(http) 주소를 돌려준다
export const postShareApi = () => post<string>(TICKET_BOOK_URL.share);
export const getShareApi = (identifier: string) =>
  get<SharedTicketBooks>(TICKET_BOOK_URL.getShare(identifier));
