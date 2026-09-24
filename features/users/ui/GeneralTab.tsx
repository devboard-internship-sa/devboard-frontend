'use client';

import { useEffect, useState } from 'react';
import { useUpdateUser } from '@/features/users/hooks';
import type { UserDetail } from '@/features/users/types';

export function GeneralTab({ userId, user }: { userId: string; user: UserDetail }) {
  const [firstName, setFirstName] = useState(user.first_name);
  const [lastName, setLastName]   = useState(user.last_name);
  const [phone, setPhone]         = useState(user.phone_number ?? '');
  const { mutate: update, isPending } = useUpdateUser(userId);

  useEffect(() => {
    setFirstName(user.first_name);
    setLastName(user.last_name);
    setPhone(user.phone_number ?? '');
  }, [user]);

  const isDirty =
    firstName !== user.first_name ||
    lastName  !== user.last_name  ||
    phone     !== (user.phone_number ?? '');

  const reset = () => {
    setFirstName(user.first_name);
    setLastName(user.last_name);
    setPhone(user.phone_number ?? '');
  };

  const initials = `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || '?';

  return (
    <div className="flex flex-col gap-4 max-w-lg">
      {/* Avatar card */}
      <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-4">Profile photo</h3>
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-[#5B6AF0] flex items-center justify-center text-white text-[20px] font-bold shrink-0">
            {initials}
          </div>
          <p className="text-[13px] text-[#6B778C]">Photo upload is not available yet.</p>
        </div>
      </div>

      {/* Info card */}
      <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-5">Personal information</h3>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-medium text-[#172B4D]">First name</label>
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-medium text-[#172B4D]">Last name</label>
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Phone number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1234567890"
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">
              Email <span className="text-[11px] text-[#6B778C] font-normal ml-1">read-only</span>
            </label>
            <input
              value={user.email}
              readOnly
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm bg-[#FAFBFC] text-[#6B778C]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">
              Username <span className="text-[11px] text-[#6B778C] font-normal ml-1">read-only</span>
            </label>
            <input
              value={user.username}
              readOnly
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm bg-[#FAFBFC] text-[#6B778C]"
            />
          </div>

          <div className="flex justify-end gap-2">
            {isDirty && (
              <button
                type="button"
                onClick={reset}
                disabled={isPending}
                className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] disabled:opacity-60 transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              onClick={() => update({ first_name: firstName.trim(), last_name: lastName.trim(), phone_number: phone.trim() })}
              disabled={isPending || !isDirty || !firstName.trim() || !lastName.trim()}
              className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
            >
              {isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
