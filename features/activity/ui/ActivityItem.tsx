import { ExternalLink } from 'lucide-react';
import { ActivityEventDot } from './ActivityEventIcon';
import { timeAgo } from '@/features/notifications/ui/timeAgo';

interface BaseProps {
  eventType: string;
  title: string;
  body: string;
  occurredAt: string;
}

interface ProjectActivityItemProps extends BaseProps {
  variant: 'project';
  ticketKeys?: string[];
}

interface TicketActivityItemProps extends BaseProps {
  variant: 'ticket';
  externalUrl?: string | null;
}

type Props = ProjectActivityItemProps | TicketActivityItemProps;

export function ActivityItem(props: Props) {
  const { eventType, body, occurredAt } = props;

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 border-b border-[#F4F5F7] last:border-0">
      <ActivityEventDot eventType={eventType} />

      <div className="flex-1 min-w-0 flex items-center gap-1.5 flex-wrap">
        {body ? (
          <span className="text-[13px] text-[#172B4D]">{body}</span>
        ) : (
          <span className="text-[13px] text-[#172B4D]">{props.title ?? ''}</span>
        )}

        {props.variant === 'project' && props.ticketKeys && props.ticketKeys.length > 0 &&
          props.ticketKeys.map(k => (
            <span key={k} className="rounded bg-[#EEF0FD] px-1 py-px text-[10px] font-mono font-semibold text-[#5B6AF0]">
              {k}
            </span>
          ))
        }

        {props.variant === 'ticket' && props.externalUrl && (
          <a
            href={props.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[11px] text-[#5B6AF0] hover:underline"
          >
            <ExternalLink size={10} />
          </a>
        )}
      </div>

      <span className="shrink-0 text-[12px] text-[#6B778C] whitespace-nowrap">{timeAgo(occurredAt)}</span>
    </div>
  );
}
