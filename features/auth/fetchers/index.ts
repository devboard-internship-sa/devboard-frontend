import { api } from '@/lib/axios';
import type {
  AuthTokens,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResendValidationPayload,
  ResetPasswordConfirmPayload,
  ResetPasswordPayload,
} from '../types';

export async function register(data: RegisterPayload): Promise<void> {
  await api.post('/auth/register/', data);
}

export async function login(data: LoginPayload): Promise<AuthTokens> {
  const res = await api.post<AuthTokens>('/auth/login/', data);
  return res.data;
}

export async function refreshToken(refresh: string): Promise<{ access_token: string; refresh_token: string }> {
  const res = await api.post<{ access_token: string; refresh_token: string }>(
    '/auth/refresh/',
    { refresh_token: refresh },
  );
  return res.data;
}

export async function logout(refreshToken: string): Promise<void> {
  await api.post('/auth/logout/', { refresh_token: refreshToken });
}

export async function logoutAll(): Promise<void> {
  await api.post('/auth/logout/all/');
}

export async function validateEmail(token: string): Promise<true> {
  await api.post('/auth/email/validate/', { token });
  return true;
}

export async function resendValidation(data: ResendValidationPayload): Promise<void> {
  await api.post('/auth/email/resend-validation/', data);
}

export async function resetPassword(data: ResetPasswordPayload): Promise<void> {
  await api.post('/auth/password/reset/', data);
}

export async function resetPasswordConfirm(data: ResetPasswordConfirmPayload): Promise<void> {
  await api.post('/auth/password/reset-confirm/', data);
}

export async function changePassword(data: ChangePasswordPayload): Promise<void> {
  await api.post('/auth/password/change/', data);
}
