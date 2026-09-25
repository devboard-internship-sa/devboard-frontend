import type { Notification } from '../types';

// Returns the app route to navigate to when a notification is clicked.
// Returns null for event types where the data doesn't include enough context
// to construct a URL (e.g. comment events have no project_id).
export function getNotificationUrl(n: Notification): string | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = n.data as Record<string, any>;

  switch (n.event_type) {
    case 'ticket.created':
    case 'ticket.updated':
      if (d.project_id && d.ticket_id)
        return `/app/projects/${d.project_id}/tickets/${d.ticket_id}`;
      break;

    case 'ticket.deleted':
      // Ticket is gone — redirect to the project's ticket list
      if (d.project_id) return `/app/projects/${d.project_id}/tickets`;
      break;

    case 'ticket.assigned': {
      const tickets = d.tickets as { ticket_id: string }[] | undefined;
      if (d.project_id && tickets?.length === 1)
        return `/app/projects/${d.project_id}/tickets/${tickets[0].ticket_id}`;
      if (d.project_id) return `/app/projects/${d.project_id}/tickets`;
      break;
    }

    case 'ticket.bulk_updated':
      if (d.project_id) return `/app/projects/${d.project_id}/tickets`;
      break;

    case 'sprint.created':
    case 'sprint.started':
    case 'sprint.completed':
    case 'sprint.deleted':
      if (d.project_id) return `/app/projects/${d.project_id}/sprints`;
      break;

    case 'project.member_added':
      if (d.project_id) return `/app/projects/${d.project_id}`;
      break;

    case 'team.member_added':
      if (d.team_id) return `/app/teams/${d.team_id}`;
      break;

    // comment.created, comment.mentioned — payload has ticket_id but not project_id
    // label.added, label.removed — not enough context
  }

  return null;
}
