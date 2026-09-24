'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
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
    onSuccess: (tokens) => {
      localStorage.setItem('access_token', tokens.access_token);
      localStorage.setItem('refresh_token', tokens.refresh_token);
    },
    onError: (err) =>
      toast.error(apiErrorMessage(err, 'Invalid email or password.')),
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: () => {
      const refresh = localStorage.getItem('refresh_token') ?? '';
      return fetchers.logout(refresh);
    },
    onSettled: () => {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    },
    onError: () => toast.error('Logout failed. Please try again.'),
  });
}

export function useLogoutAll() {
  return useMutation({
    mutationFn: fetchers.logoutAll,
    onSettled: () => {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    },
    onSuccess: () => toast.success('Signed out of all devices.'),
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
    onSuccess: () => toast.success('Password updated. You can now sign in.'),
    onError: (err) =>
      toast.error(apiErrorMessage(err, 'Reset link is invalid or expired.')),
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
