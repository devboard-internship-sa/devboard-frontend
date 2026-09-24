'use client';

import { useQuery } from '@tanstack/react-query';
import { listSprints } from '../fetchers';

export function useSprints(projectId: string) {
  return useQuery({
    queryKey: ['sprints', projectId],
    queryFn: () => listSprints(projectId),
    enabled: !!projectId,
  });
}
