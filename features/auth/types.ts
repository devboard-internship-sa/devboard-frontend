export interface UserInfo {
  id: string;
  email: string;
  global_role: string;
  first_name: string;
  last_name: string;
}

// Returned by our Next.js login route handler (tokens stay in httpOnly cookies)
export interface LoginResponse {
  user: UserInfo;
}

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  password: string;
  phone_number: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ResendValidationPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
}

export interface ResetPasswordConfirmPayload {
  token: string;
  new_password: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}
