import { useCallback } from 'react';

import { getTicketBookDetailApi, getTicketBooksApi, type TicketBook } from '@/api/ticketBookApi';

import { useFocusFetch } from './useFocusFetch';

export const useTicketBooks = () => useFocusFetch<TicketBook[]>(getTicketBooksApi);

export const useTicketBook = (id: string) =>
  useFocusFetch<TicketBook>(useCallback(() => getTicketBookDetailApi(id), [id]));
