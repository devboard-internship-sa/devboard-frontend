import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});

export const registerSchema = z
  .object({
    first_name: z.string().min(1, 'Required'),
    last_name: z.string().min(1, 'Required'),
    username: z.string().min(1, 'Required').max(32, 'Max 32 characters'),
    email: z.string().email('Invalid email'),
    phone_number: z
      .string()
      .min(1, 'Required')
      .max(15, 'Max 15 digits')
      .regex(/^\d+$/, 'Digits only'),
    password: z.string().min(8, 'Minimum 8 characters'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });

export const resendValidationSchema = z.object({
  email: z.string().email('Invalid email'),
});

export const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email'),
});

export const resetPasswordConfirmSchema = z
  .object({
    new_password: z.string().min(8, 'Minimum 8 characters'),
    confirm: z.string(),
  })
  .refine((d) => d.new_password === d.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Required'),
    new_password: z.string().min(8, 'Minimum 8 characters'),
    confirm: z.string(),
  })
  .refine((d) => d.new_password === d.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ResendValidationValues = z.infer<typeof resendValidationSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type ResetPasswordConfirmValues = z.infer<typeof resetPasswordConfirmSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
