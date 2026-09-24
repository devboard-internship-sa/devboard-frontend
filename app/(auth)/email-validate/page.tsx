'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { AuthCard } from '@/components/ui/auth-card';
import { useValidateEmail, useResendValidation } from '@/features/auth/hooks';

function Spinner() {
  return (
    <AuthCard title="Verifying…" subtitle="Please wait while we verify your email.">
      <div className="flex justify-center py-4">
        <Loader2 size={32} className="animate-spin text-[#5B6AF0]" />
      </div>
    </AuthCard>
  );
}

export default function EmailValidatePage() {
  const [token, setToken] = useState<string | null>(null);
  // Keep the spinner visible for at least 1.5 s so the error state isn't jarring
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token') ?? '');
    const t = setTimeout(() => setReady(true), 3000);
    return () => clearTimeout(t);
  }, []);

  const { isLoading, isSuccess, isError } = useValidateEmail(token ?? '');
  const { mutate: resend, isPending: resendPending, isSuccess: resendDone } = useResendValidation();

  const handleResend = () => {
    let email = '';
    try {
      email = JSON.parse(atob((token ?? '').split('.')[1])).email ?? '';
    } catch {
      //
    }
    if (!email) {
      toast.error('Could not extract email from the link. Please enter it manually.');
      return;
    }
    resend({ email }, { onSuccess: () => toast.success(`Verification link resent to ${email}.`) });
  };

  // Show spinner while: token not yet read, query loading, OR minimum display time not elapsed
  if (token === null || isLoading || !ready) return <Spinner />;

  if (!token) {
    return (
      <AuthCard title="Invalid link" subtitle="This verification link is missing a token.">
        <div className="flex flex-col items-center gap-4 text-center">
          <XCircle size={40} className="text-[#BF2600]" />
          <Link href="/login" className="text-[13px] text-[#5B6AF0] hover:underline">
            Back to sign in
          </Link>
        </div>
      </AuthCard>
    );
  }

  if (isSuccess) {
    return (
      <AuthCard title="Email verified!" subtitle="Your account is now active.">
        <div className="flex flex-col items-center gap-5 text-center">
          <CheckCircle size={40} className="text-[#006644]" />
          <p className="text-sm text-[#172B4D]">
            Your email has been verified. You can now sign in to Devboard.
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

  if (isError) {
    return (
      <AuthCard title="Link expired" subtitle="This verification link is no longer valid.">
        <div className="flex flex-col items-center gap-5 text-center">
          <XCircle size={40} className="text-[#BF2600]" />
          <p className="text-sm text-[#172B4D]">
            The link may have expired or already been used. Request a new one below.
          </p>
          {resendDone ? (
            <p className="text-[13px] text-[#006644]">Verification email sent. Check your inbox.</p>
          ) : (
            <button
              onClick={handleResend}
              disabled={resendPending}
              className="w-full rounded bg-[#5B6AF0] py-2 text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60"
            >
              {resendPending ? 'Sending…' : 'Resend verification email'}
            </button>
          )}
          <Link href="/login" className="text-[13px] text-[#6B778C] hover:underline">
            Back to sign in
          </Link>
        </div>
      </AuthCard>
    );
  }

  return <Spinner />;
}
