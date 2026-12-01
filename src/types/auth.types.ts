export type Role = 'GUEST' | 'HOST' | 'ADMIN';

export interface User {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: Role;
  is_verified: boolean;
  created_at: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  mobile: string;
  role: 'GUEST' | 'HOST';
}

export interface OtpVerifyResponse {
  message: string;
  status?: 'SET_MPIN_REQUIRED' | 'ENTER_MPIN';
  otpTicket?: string;
  role?: Role;
  user?: User;
  accessToken?: string;
  refreshToken?: string;
}

export interface AuthSuccessResponse {
  message: string;
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiErrorShape {
  message: string;
  errors?: { field: string; message: string }[];
}
