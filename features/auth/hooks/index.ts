'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
import type { UserInfo } from '../types';
import type {
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResendValidationPayload,
  ResetPasswordConfirmPayload,
  ResetPasswordPayload,
} from '../types';

function apiErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const data = (err as { response?: { data?: unknown } }).response?.data;
    if (typeof data === 'string') return data;
    if (data && typeof data === 'object') {
      const first = Object.values(data as Record<string, unknown>)[0];
      if (Array.isArray(first)) return first[0] as string;
      if (typeof first === 'string') return first;
    }
  }
  return fallback;
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterPayload) => fetchers.register(data),
    onError: (err) =>
      toast.error(apiErrorMessage(err, 'Registration failed. Please try again.')),
  });
}

export function useLogin() {
  return useMutation({
    mutationFn: (data: LoginPayload) => fetchers.login(data),
    // Tokens are set as httpOnly cookies by the route handler — nothing to store here
    onError: (err) =>
      toast.error(apiErrorMessage(err, 'Invalid email or password.')),
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: fetchers.logout,
    onError: () => toast.error('Logout failed. Please try again.'),
  });
}

export function useLogoutAll() {
  return useMutation({
    mutationFn: fetchers.logoutAll,
    onSuccess: () => {
      if (typeof window !== 'undefined') window.location.href = '/login';
    },
    onError: () => toast.error('Logout failed. Please try again.'),
  });
}

export function useValidateEmail(token: string) {
  return useQuery({
    queryKey: ['validate-email', token],
    queryFn: () => fetchers.validateEmail(token),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  });
}

export function useResendValidation() {
  return useMutation({
    mutationFn: (data: ResendValidationPayload) => fetchers.resendValidation(data),
    onError: (err) =>
      toast.error(apiErrorMessage(err, 'Could not resend verification email.')),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (data: ResetPasswordPayload) => fetchers.resetPassword(data),
    onError: (err) =>
      toast.error(apiErrorMessage(err, 'Could not send reset link.')),
  });
}

export function useResetPasswordConfirm() {
  return useMutation({
    mutationFn: (data: ResetPasswordConfirmPayload) =>
      fetchers.resetPasswordConfirm(data),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordPayload) => fetchers.changePassword(data),
    onSuccess: () => toast.success('Password changed successfully.'),
    onError: (err) =>
      toast.error(apiErrorMessage(err, 'Could not change password.')),
  });
}

export function useCurrentUser(): UserInfo | null {
  const [user, setUser] = useState<UserInfo | null>(null);
  useEffect(() => {
    try {
      const raw = document.cookie
        .split('; ')
        .find(row => row.startsWith('devboard_user='))
        ?.split('=').slice(1).join('=');
      if (raw) setUser(JSON.parse(decodeURIComponent(raw)) as UserInfo);
    } catch {}
  }, []);
  return user;
}
