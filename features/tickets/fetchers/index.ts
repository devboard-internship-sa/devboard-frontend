import { api } from '@/lib/axios';
import type { CreateTicketPayload, PaginatedTicketMinimal, PaginatedTickets, Ticket, UpdateTicketPayload } from '../types';

export async function listTickets(
  projectId: string,
  params?: {
    type?: string;
    status?: string;
    priority?: string;
    assignee_id?: string;
    sprint_id?: string;
    limit?: number;
    offset?: number;
  },
): Promise<PaginatedTickets> {
  const res = await api.get<PaginatedTickets>(`/projects/${projectId}/tickets/`, {
    params: { limit: 100, ...params },
  });
  return res.data;
}

export async function getTicket(ticketId: string): Promise<Ticket> {
  const res = await api.get<Ticket>(`/tickets/${ticketId}/`);
  return res.data;
}

export async function createTicket(projectId: string, data: CreateTicketPayload): Promise<Ticket> {
  const res = await api.post<Ticket>(`/projects/${projectId}/tickets/`, data);
  return res.data;
}

export async function updateTicket(ticketId: string, data: UpdateTicketPayload): Promise<Ticket> {
  const res = await api.put<Ticket>(`/tickets/${ticketId}/`, data);
  return res.data;
}

export async function deleteTicket(ticketId: string): Promise<void> {
  await api.delete(`/tickets/${ticketId}/`);
}

export async function getTicketChildren(ticketId: string): Promise<PaginatedTicketMinimal> {
  const res = await api.get<PaginatedTicketMinimal>(`/tickets/${ticketId}/children/`);
  return res.data;
}

export async function attachLabel(ticketId: string, labelId: string): Promise<void> {
  await api.post(`/tickets/${ticketId}/labels/`, { label_id: labelId });
}

export async function detachLabel(ticketId: string, labelId: string): Promise<void> {
  await api.delete(`/tickets/${ticketId}/labels/${labelId}/`);
}

export async function getBoard(projectId: string): Promise<PaginatedTicketMinimal> {
  const res = await api.get<PaginatedTicketMinimal>(`/projects/${projectId}/board/`, {
    params: { limit: 100 },
  });
  return res.data;
}

export async function getBacklog(projectId: string): Promise<PaginatedTickets> {
  const res = await api.get<PaginatedTickets>(`/projects/${projectId}/backlog/`, {
    params: { limit: 100 },
  });
  return res.data;
}
