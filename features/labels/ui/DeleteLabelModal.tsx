'use client';

import { Modal } from '@/components/ui/Modal';
import { LabelPill } from './LabelPill';
import { useDeleteLabel } from '@/features/labels/hooks';
import type { Label } from '@/features/labels/types';

export function DeleteLabelModal({ projectId, label, onClose }: {
  projectId: string;
  label: Label;
  onClose: () => void;
}) {
  const { mutate: del, isPending } = useDeleteLabel(projectId);

  return (
    <Modal title="Delete label" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-1">
        Delete label <LabelPill name={label.name} color={label.color} size="sm" />?
      </p>
      <p className="text-sm text-[#6B778C] mb-5">
        This label will be removed from all tickets that use it.
      </p>
      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={() => del(label.id, { onSuccess: onClose })}
          disabled={isPending}
          className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
        >
          {isPending ? 'Deleting…' : 'Delete label'}
        </button>
      </div>
    </Modal>
  );
}
