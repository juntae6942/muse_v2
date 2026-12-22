import { ACTOR_URL, GENRE_URL, TICKET_BOOK_URL } from '@/constants/api';

import { del, formDataPost, get, patch, post } from './base';

export const getTicketBooksApi = () => get(TICKET_BOOK_URL.ticketBooks);
export const postTicketBookApi = (data: unknown) => post(TICKET_BOOK_URL.ticketBooks, data);

export const postGenreApi = (genres: string[], performanceId: number) =>
  post(GENRE_URL.genre, { genres, performanceId });
export const patchGenreApi = (genres: string[], performanceId: number) =>
  patch(GENRE_URL.genre, { genres, performanceId });

export const getTicketBookDetailApi = (ticketBookId: number | string) =>
  get(TICKET_BOOK_URL.detail(ticketBookId));
export const updateTicketBookApi = (ticketBookId: number | string, data: unknown) =>
  patch(TICKET_BOOK_URL.detail(ticketBookId), data);
export const deleteTicketBookApi = (ticketBookId: number | string) =>
  del(TICKET_BOOK_URL.detail(ticketBookId));

export const getMonthTicketBooksApi = (year: number, month: number) =>
  get(TICKET_BOOK_URL.month, { params: { year, month } });

export const postShareApi = () => formDataPost(TICKET_BOOK_URL.share);
export const getShareApi = (identifier: string) => get(TICKET_BOOK_URL.getShare(identifier));

export const getActorSearchApi = async (name: string) => {
  const response = await get(ACTOR_URL.search(name));
  return response.data;
};
