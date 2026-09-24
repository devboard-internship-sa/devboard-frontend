'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthCard } from '@/components/ui/auth-card';
import { useLogin } from '@/features/auth/hooks';
import { loginSchema, type LoginValues } from '@/features/auth/schemas';

export default function LoginPage() {
  const router = useRouter();
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (values: LoginValues) => {
    login(values, { onSuccess: () => router.push('/app/teams') });
  };

  return (
    <AuthCard title="Sign in" subtitle="Welcome back to Devboard.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-medium text-[#172B4D]">Email</label>
          <input
            type="email"
            placeholder="you@company.com"
            className="rounded border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-[12px] text-[#BF2600]">{errors.email.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label className="text-[13px] font-medium text-[#172B4D]">Password</label>
            <Link href="/forgot-password" className="text-[12px] text-[#5B6AF0] hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            placeholder="••••••••"
            className="rounded border border-[#DFE1E6] px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
            {...register('password')}
          />
          {errors.password && (
            <p className="text-[12px] text-[#BF2600]">{errors.password.message}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="mt-1 w-full rounded bg-[#5B6AF0] py-2 text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60"
        >
          {isPending ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="text-center text-[13px] text-[#6B778C]">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-[#5B6AF0] hover:underline">
            Create account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
