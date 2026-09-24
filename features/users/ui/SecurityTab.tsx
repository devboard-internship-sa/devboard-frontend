'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useChangePassword, useLogoutAll } from '@/features/auth/hooks';
import { useDeleteUser } from '@/features/users/hooks';

function DeleteAccountModal({ email, userId, onClose }: {
  email: string; userId: string; onClose: () => void;
}) {
  const [confirm, setConfirm] = useState('');
  const { mutate: del, isPending } = useDeleteUser(userId);

  return (
    <Modal title="Delete account" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-2">
        This will permanently delete your account and all associated data. You will lose access to all teams and projects immediately.
      </p>
      <p className="text-sm font-medium text-[#BF2600] mb-4">This action cannot be undone.</p>
      <div className="flex flex-col gap-1 mb-5">
        <label className="text-[13px] font-medium text-[#172B4D]">
          Type <span className="font-mono">{email}</span> to confirm
        </label>
        <input
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder={email}
          className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#BF2600] focus:ring-1 focus:ring-[#BF2600]"
        />
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors">
          Cancel
        </button>
        <button
          onClick={() => del()}
          disabled={confirm !== email || isPending}
          className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
        >
          {isPending ? 'Deleting…' : 'Delete account'}
        </button>
      </div>
    </Modal>
  );
}

export function SecurityTab({ userId, email }: { userId: string; email: string }) {
  const [current, setCurrent] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [deleteOpen, setDeleteOpen]         = useState(false);
  const [logoutAllOpen, setLogoutAllOpen]   = useState(false);
  const { mutate: changePw, isPending }     = useChangePassword();
  const { mutate: logoutAll, isPending: loggingOut } = useLogoutAll();

  const mismatch  = newPass.length > 0 && confirm.length > 0 && newPass !== confirm;
  const canSubmit = current.length > 0 && newPass.length >= 8 && newPass === confirm;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    changePw(
      { current_password: current, new_password: newPass },
      { onSuccess: () => { setCurrent(''); setNewPass(''); setConfirm(''); } },
    );
  };

  return (
    <div className="flex flex-col gap-4 max-w-lg">
      <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-5">Change password</h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Current password</label>
            <input
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              placeholder="••••••••"
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">New password</label>
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Min. 8 characters"
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
            />
            {newPass.length > 0 && newPass.length < 8 && (
              <p className="text-[12px] text-[#BF2600]">Minimum 8 characters</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Confirm password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              className={`rounded border px-3 py-2 text-sm outline-none focus:ring-1 ${
                mismatch
                  ? 'border-[#BF2600] focus:border-[#BF2600] focus:ring-[#BF2600]'
                  : 'border-[#DFE1E6] focus:border-[#5B6AF0] focus:ring-[#5B6AF0]'
              }`}
            />
            {mismatch && <p className="text-[12px] text-[#BF2600]">Passwords do not match</p>}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!canSubmit || isPending}
              className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
            >
              {isPending ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Sessions</h3>
        <p className="text-[13px] text-[#6B778C] mb-4">Sign out of all devices where your account is currently active.</p>
        <button
          onClick={() => setLogoutAllOpen(true)}
          disabled={loggingOut}
          className="px-4 py-2 rounded border border-[#DFE1E6] text-sm font-medium text-[#172B4D] hover:bg-[#F4F5F7] disabled:opacity-60 transition-colors"
        >
          Log out of all devices
        </button>
      </div>

      {logoutAllOpen && (
        <Modal title="Log out of all devices" onClose={() => setLogoutAllOpen(false)}>
          <p className="text-sm text-[#6B778C] mb-5">
            This will immediately end all active sessions on every device. You will be redirected to the login page.
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setLogoutAllOpen(false)}
              className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => logoutAll()}
              disabled={loggingOut}
              className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
            >
              {loggingOut ? 'Signing out…' : 'Yes, log out everywhere'}
            </button>
          </div>
        </Modal>
      )}

      <div className="bg-white rounded-lg border border-[#FFEBE6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-1">Danger zone</h3>
        <p className="text-[13px] text-[#6B778C] mb-4">Permanently delete your account and all data.</p>
        <button
          onClick={() => setDeleteOpen(true)}
          className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] transition-colors"
        >
          Delete account…
        </button>
      </div>

      {deleteOpen && (
        <DeleteAccountModal email={email} userId={userId} onClose={() => setDeleteOpen(false)} />
      )}
    </div>
  );
}
