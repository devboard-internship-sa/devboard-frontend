import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { AuthCard } from '@/components/ui/auth-card';

export default function ValidateEmailPage() {
  return (
    <AuthCard title="Check your email" subtitle="A verification link has been sent to your address.">
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DEEBFF]">
          <MailCheck size={26} className="text-[#0052CC]" />
        </div>
        <p className="text-sm leading-relaxed text-[#172B4D]">
          Click the link in the email to verify your account. The link expires in 24 hours.
        </p>
        <p className="text-[13px] text-[#6B778C]">
          Didn&apos;t receive it?{' '}
          <Link href="/resend-validation" className="text-[#5B6AF0] hover:underline">
            Resend verification email
          </Link>
        </p>
        <Link href="/login" className="text-[13px] text-[#6B778C] no-underline hover:underline">
          ← Back to sign in
        </Link>
      </div>
    </AuthCard>
  );
}
