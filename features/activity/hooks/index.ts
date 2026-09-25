'use client';

import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import * as fetchers from '../fetchers';

const PAGE_SIZE = 20;

const KEYS = {
  project: (id: string, skip: number) => ['activity', 'project', id, skip] as const,
  ticket:  (id: string, skip: number) => ['activity', 'ticket',  id, skip] as const,
};

function paginationState(skip: number, total: number | undefined, setSkip: (s: number) => void) {
  const t = total ?? 0;
  const page = Math.floor(skip / PAGE_SIZE) + 1;
  const totalPages = Math.max(1, Math.ceil(t / PAGE_SIZE));
  return {
    page,
    totalPages,
    hasPrev: page > 1,
    hasMore: page < totalPages,
    goToPage: (n: number) => setSkip((Math.max(1, Math.min(n, totalPages)) - 1) * PAGE_SIZE),
    loadPrev: () => setSkip(Math.max(0, skip - PAGE_SIZE)),
    loadNext: () => setSkip(skip + PAGE_SIZE),
    reset:    () => setSkip(0),
  };
}

export function useProjectActivity(projectId: string) {
  const [skip, setSkip] = useState(0);
  const query = useQuery({
    queryKey: KEYS.project(projectId, skip),
    queryFn: () => fetchers.listProjectActivity(projectId, { limit: PAGE_SIZE, skip }),
    enabled: !!projectId,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
  return { ...query, skip, ...paginationState(skip, query.data?.total, setSkip) };
}

export function useTicketActivity(ticketId: string) {
  const [skip, setSkip] = useState(0);
  const query = useQuery({
    queryKey: KEYS.ticket(ticketId, skip),
    queryFn: () => fetchers.listTicketActivity(ticketId, { limit: PAGE_SIZE, skip }),
    enabled: !!ticketId,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
  return { ...query, skip, ...paginationState(skip, query.data?.total, setSkip) };
}
