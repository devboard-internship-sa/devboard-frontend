import { useMutation } from '@tanstack/react-query';
import { sendChatMessage } from '../fetchers';

export function useSendChatMessage(projectId: string) {
  return useMutation({
    mutationFn: (message: string) => sendChatMessage(projectId, message),
  });
}
