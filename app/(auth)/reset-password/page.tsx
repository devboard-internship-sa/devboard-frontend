'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { AuthCard } from '@/components/ui/auth-card';
import { useResetPasswordConfirm } from '@/features/auth/hooks';
import { resetPasswordConfirmSchema, type ResetPasswordConfirmValues } from '@/features/auth/schemas';

const inputCls =
  'rounded border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]';

function Spinner() {
  return (
    <AuthCard title="Loading…" subtitle="Please wait a moment.">
      <div className="flex justify-center py-4">
        <Loader2 size={32} className="animate-spin text-[#5B6AF0]" />
      </div>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [succeeded, setSucceeded]   = useState(false);
  const [expired, setExpired]       = useState(false);
  const [verifying, setVerifying]   = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('token') ?? '';
    setToken(t);

    // Decode JWT expiry client-side — if already expired, skip the form entirely.
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        setExpired(true);
      }
    } catch {
      // Opaque token or malformed — let the server decide on submit.
    }

    const id = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(id);
  }, []);

  const { mutate: confirm, isPending } = useResetPasswordConfirm();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordConfirmValues>({
    resolver: zodResolver(resetPasswordConfirmSchema),
  });

  const onSubmit = (values: ResetPasswordConfirmValues) => {
    confirm(
      { token: token ?? '', new_password: values.new_password },
      {
        onSuccess: () => setSucceeded(true),
        onError: () => {
          setVerifying(true);
          setTimeout(() => { setVerifying(false); setExpired(true); }, 1500);
        },
      },
    );
  };

  if (token === null || !ready || verifying) return <Spinner />;

  if (!token) {
    return (
      <AuthCard title="Invalid link" subtitle="This password reset link is missing a token.">
        <div className="flex flex-col items-center gap-4 text-center">
          <XCircle size={40} className="text-[#BF2600]" />
          <Link href="/forgot-password" className="text-[13px] text-[#5B6AF0] hover:underline">
            Request a new reset link
          </Link>
        </div>
      </AuthCard>
    );
  }

  if (succeeded) {
    return (
      <AuthCard title="Password updated!" subtitle="Your password has been changed successfully.">
        <div className="flex flex-col items-center gap-5 text-center">
          <CheckCircle size={40} className="text-[#006644]" />
          <p className="text-sm text-[#172B4D]">
            You can now sign in with your new password.
          </p>
          <Link
            href="/login"
            className="w-full rounded bg-[#5B6AF0] py-2 text-center text-sm font-medium text-white hover:bg-[#4A59DF]"
          >
            Sign in
          </Link>
        </div>
      </AuthCard>
    );
  }

  if (expired) {
    return (
      <AuthCard title="Link expired" subtitle="This password reset link is no longer valid.">
        <div className="flex flex-col items-center gap-5 text-center">
          <XCircle size={40} className="text-[#BF2600]" />
          <p className="text-sm text-[#172B4D]">
            The link may have expired or already been used. Request a new one below.
          </p>
          <Link
            href="/forgot-password"
            className="w-full rounded bg-[#5B6AF0] py-2 text-center text-sm font-medium text-white hover:bg-[#4A59DF]"
          >
            Request a new reset link
          </Link>
          <Link href="/login" className="text-[13px] text-[#6B778C] hover:underline">
            Back to sign in
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Set new password" subtitle="Enter and confirm your new password.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">New password</label>
          <input
            type="password"
            placeholder="••••••••"
            className={inputCls}
            {...register('new_password')}
          />
          {errors.new_password && (
            <p className="text-[12px] text-[#BF2600]">{errors.new_password.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Confirm password</label>
          <input
            type="password"
            placeholder="••••••••"
            className={inputCls}
            {...register('confirm')}
          />
          {errors.confirm && (
            <p className="text-[12px] text-[#BF2600]">{errors.confirm.message}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded bg-[#5B6AF0] py-2 text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60"
        >
          {isPending ? 'Saving…' : 'Set password'}
        </button>
        <p className="text-center text-[13px]">
          <Link href="/login" className="text-[#6B778C] hover:underline">
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
