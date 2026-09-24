'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { useCreateSprint, useUpdateSprint } from '../hooks';
import type { Sprint } from '../types';

function Field({ label, required, error, children }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[13px] font-medium text-[#172B4D]">
        {label}{required && <span className="text-[#BF2600] ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-[11px] text-[#BF2600]">{error}</p>}
    </div>
  );
}

const INPUT = 'rounded border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] w-full bg-white';

export function SprintFormModal({
  projectId,
  sprint,
  onClose,
}: {
  projectId: string;
  sprint?: Sprint;
  onClose: () => void;
}) {
  const isEdit = !!sprint;

  const [name, setName]           = useState(sprint?.name ?? '');
  const [goal, setGoal]           = useState(sprint?.goal ?? '');
  const [startDate, setStartDate] = useState(sprint?.start_date ?? '');
  const [endDate, setEndDate]     = useState(sprint?.end_date ?? '');
  const [nameErr, setNameErr]     = useState('');

  const { mutate: create, isPending: creating } = useCreateSprint(projectId);
  const { mutate: update, isPending: updating } = useUpdateSprint(projectId);
  const isPending = creating || updating;

  function submit() {
    if (!name.trim()) { setNameErr('Name is required'); return; }

    const payload = {
      name:       name.trim(),
      goal:       goal.trim() || undefined,
      start_date: startDate || null,
      end_date:   endDate   || null,
    };

    if (isEdit) {
      update({ sprintId: sprint.id, data: payload }, { onSuccess: onClose });
    } else {
      create(payload, { onSuccess: onClose });
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#DFE1E6]">
          <h2 className="text-[16px] font-semibold text-[#172B4D]">
            {isEdit ? 'Edit sprint' : 'Create sprint'}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#F4F5F7] text-[#6B778C] transition-colors">
            <X size={17} />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          <Field label="Sprint name" required error={nameErr}>
            <input
              value={name}
              onChange={e => { setName(e.target.value); setNameErr(''); }}
              placeholder="e.g. Sprint 14"
              autoFocus
              className={INPUT}
            />
          </Field>

          <Field label="Goal">
            <textarea
              value={goal}
              onChange={e => setGoal(e.target.value)}
              rows={2}
              placeholder="What should this sprint achieve?"
              className={`${INPUT} resize-none`}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date">
              <input
                type="date"
                value={startDate ?? ''}
                onChange={e => setStartDate(e.target.value)}
                className={INPUT}
              />
            </Field>
            <Field label="End date">
              <input
                type="date"
                value={endDate ?? ''}
                onChange={e => setEndDate(e.target.value)}
                className={INPUT}
              />
            </Field>
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-4 border-t border-[#DFE1E6]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={isPending}
            className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create sprint'}
          </button>
        </div>
      </div>
    </div>
  );
}
