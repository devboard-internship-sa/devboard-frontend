'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
import type { CreateTicketPayload, TicketFilters, UpdateTicketPayload } from '../types';
// TicketMinimal / PaginatedTicketMinimal are the shapes from children endpoint

const KEYS = {
  list:     (pid: string) => ['tickets', 'project', pid] as const,
  detail:   (id: string)  => ['tickets', id] as const,
  children: (id: string)  => ['tickets', id, 'children'] as const,
  board:    (pid: string) => ['tickets', 'board', pid] as const,
  backlog:  (pid: string) => ['tickets', 'backlog', pid] as const,
};

export function useTickets(projectId: string, filters?: TicketFilters) {
  const { search, ...apiFilters } = filters ?? {};
  // Strip empty strings (unset filter selects) before sending to API
  const cleanParams = Object.fromEntries(
    Object.entries(apiFilters).filter(([, v]) => v !== '' && v != null),
  );
  return useQuery({
    queryKey: [...KEYS.list(projectId), cleanParams],
    queryFn: () => fetchers.listTickets(projectId, cleanParams),
    enabled: !!projectId,
    placeholderData: keepPreviousData,
  });
}

export function useTicket(ticketId: string) {
  return useQuery({
    queryKey: KEYS.detail(ticketId),
    queryFn: () => fetchers.getTicket(ticketId),
    enabled: !!ticketId,
  });
}

export function useTicketChildren(ticketId: string) {
  return useQuery({
    queryKey: KEYS.children(ticketId),
    queryFn: () => fetchers.getTicketChildren(ticketId),
    enabled: !!ticketId,
  });
}

export function useCreateTicket(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTicketPayload) => fetchers.createTicket(projectId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.list(projectId) });
      qc.invalidateQueries({ queryKey: KEYS.board(projectId) });
      qc.invalidateQueries({ queryKey: KEYS.backlog(projectId) });
      toast.success('Ticket created.');
    },
    onError: () => toast.error('Could not create ticket.'),
  });
}

export function useUpdateTicket(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ticketId, data }: { ticketId: string; data: UpdateTicketPayload }) =>
      fetchers.updateTicket(ticketId, data),
    onSuccess: (_, { ticketId }) => {
      qc.invalidateQueries({ queryKey: KEYS.list(projectId) });
      qc.invalidateQueries({ queryKey: KEYS.detail(ticketId) });
      qc.invalidateQueries({ queryKey: KEYS.board(projectId) });
      qc.invalidateQueries({ queryKey: KEYS.backlog(projectId) });
      toast.success('Ticket updated.');
    },
    onError: () => toast.error('Could not update ticket.'),
  });
}

export function useDeleteTicket(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ticketId: string) => fetchers.deleteTicket(ticketId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.list(projectId) });
      qc.invalidateQueries({ queryKey: KEYS.board(projectId) });
      qc.invalidateQueries({ queryKey: KEYS.backlog(projectId) });
      toast.success('Ticket deleted.');
    },
    onError: () => toast.error('Could not delete ticket.'),
  });
}

export function useBoard(projectId: string) {
  return useQuery({
    queryKey: KEYS.board(projectId),
    queryFn: () => fetchers.getBoard(projectId),
    enabled: !!projectId,
  });
}

export function useBacklog(projectId: string) {
  return useQuery({
    queryKey: KEYS.backlog(projectId),
    queryFn: () => fetchers.getBacklog(projectId),
    enabled: !!projectId,
  });
}

export function useAttachLabel(projectId: string, ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (labelId: string) => fetchers.attachLabel(ticketId, labelId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.detail(ticketId) });
      qc.invalidateQueries({ queryKey: KEYS.list(projectId) });
    },
    onError: () => toast.error('Could not attach label.'),
  });
}

export function useDetachLabel(projectId: string, ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (labelId: string) => fetchers.detachLabel(ticketId, labelId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.detail(ticketId) });
      qc.invalidateQueries({ queryKey: KEYS.list(projectId) });
    },
    onError: () => toast.error('Could not detach label.'),
  });
}
