'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthCard } from '@/components/ui/auth-card';
import { useResendValidation } from '@/features/auth/hooks';
import { resendValidationSchema, type ResendValidationValues } from '@/features/auth/schemas';

const inputCls =
  'rounded border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]';

export default function ResendValidationPage() {
  const { mutate: resend, isPending, isSuccess, variables } = useResendValidation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResendValidationValues>({
    resolver: zodResolver(resendValidationSchema),
  });

  const onSubmit = (values: ResendValidationValues) => {
    resend(values);
  };

  return (
    <AuthCard title="Resend verification" subtitle="Enter your email to receive a new verification link.">
      {isSuccess ? (
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-full rounded bg-[#E3FCEF] px-3 py-2 text-[13px] text-[#006644]">
            Verification link sent to <strong>{variables?.email}</strong>.
          </div>
          <Link href="/login" className="text-[13px] text-[#5B6AF0] hover:underline">
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Email</label>
            <input
              type="email"
              placeholder="you@company.com"
              className={inputCls}
              {...register('email')}
            />
            {errors.email && (
              <p className="text-[12px] text-[#BF2600]">{errors.email.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded bg-[#5B6AF0] py-2 text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60"
          >
            {isPending ? 'Sending…' : 'Send verification link'}
          </button>
          <p className="text-center text-[13px]">
            <Link href="/login" className="text-[#5B6AF0] hover:underline">
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}
