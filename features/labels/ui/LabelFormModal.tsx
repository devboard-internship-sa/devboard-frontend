'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { ColorPicker } from './ColorPicker';
import { LabelPill } from './LabelPill';
import { useCreateLabel, useUpdateLabel } from '@/features/labels/hooks';
import type { Label } from '@/features/labels/types';

const DEFAULT_COLOR = '#3B82F6';

export function LabelFormModal({ projectId, label, onClose }: {
  projectId: string;
  label?: Label;
  onClose: () => void;
}) {
  const isEdit = !!label;
  const [name, setName]     = useState(label?.name ?? '');
  const [color, setColor]   = useState(label?.color ?? DEFAULT_COLOR);
  const [nameErr, setNameErr] = useState('');

  const { mutate: create, isPending: creating } = useCreateLabel(projectId);
  const { mutate: update, isPending: updating } = useUpdateLabel(projectId);
  const isPending = creating || updating;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setNameErr('Name is required'); return; }
    if (isEdit) {
      update({ labelId: label.id, data: { name: name.trim(), color } }, { onSuccess: onClose });
    } else {
      create({ name: name.trim(), color }, { onSuccess: onClose });
    }
  };

  return (
    <Modal title={isEdit ? 'Edit label' : 'Create label'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Label name</label>
          <input
            value={name}
            onChange={(e) => { setName(e.target.value); setNameErr(''); }}
            placeholder="e.g. performance"
            autoFocus
            className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
          />
          {nameErr && <p className="text-[12px] text-[#BF2600]">{nameErr}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-medium text-[#172B4D]">Colour</label>
          <ColorPicker value={color} onChange={setColor} />
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[12px] text-[#6B778C]">Preview:</span>
          <LabelPill name={name || 'label'} color={color} />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create label'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
