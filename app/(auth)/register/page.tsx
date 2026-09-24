'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthCard } from '@/components/ui/auth-card';
import { useRegister } from '@/features/auth/hooks';
import { registerSchema, type RegisterValues } from '@/features/auth/schemas';

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[13px] font-medium text-[#172B4D]">{label}</label>
      {children}
      {error && <p className="text-[12px] text-[#BF2600]">{error}</p>}
    </div>
  );
}

const inputCls =
  'rounded border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]';

export default function RegisterPage() {
  const router = useRouter();
  const { mutate: doRegister, isPending } = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = (values: RegisterValues) => {
    const { confirm: _, ...payload } = values;
    doRegister(payload, {
      onSuccess: () => router.push('/validate-email'),
    });
  };

  return (
    <AuthCard title="Create account" subtitle="Join your team on Devboard.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" error={errors.first_name?.message}>
            <input className={inputCls} placeholder="Alex" {...register('first_name')} />
          </Field>
          <Field label="Last name" error={errors.last_name?.message}>
            <input className={inputCls} placeholder="Rivera" {...register('last_name')} />
          </Field>
        </div>
        <Field label="Username" error={errors.username?.message}>
          <input className={inputCls} placeholder="alexrivera" {...register('username')} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input
            className={inputCls}
            type="email"
            placeholder="you@company.com"
            {...register('email')}
          />
        </Field>
        <Field label="Phone number" error={errors.phone_number?.message}>
          <input
            className={inputCls}
            type="tel"
            placeholder="1234567890"
            {...register('phone_number')}
          />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <input
            className={inputCls}
            type="password"
            placeholder="••••••••"
            {...register('password')}
          />
        </Field>
        <Field label="Confirm password" error={errors.confirm?.message}>
          <input
            className={inputCls}
            type="password"
            placeholder="••••••••"
            {...register('confirm')}
          />
        </Field>
        <button
          type="submit"
          disabled={isPending}
          className="mt-1 w-full rounded bg-[#5B6AF0] py-2 text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60"
        >
          {isPending ? 'Creating account…' : 'Create account'}
        </button>
        <p className="text-center text-[13px] text-[#6B778C]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#5B6AF0] hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
