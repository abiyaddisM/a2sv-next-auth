// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  profileComplete: boolean;
  profilePicUrl?: string;
}

// Auth API Response Types
export interface SignupResponse {
  success: boolean;
  message: string;
  data?: {
    email: string;
  };
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
  data?: User;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken: string;
    refreshToken: string;
    user: User;
  };
}

// Form Data Types
export interface SignupFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
}

export interface VerifyEmailFormData {
  email: string;
  OTP: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

// Form Validation Error Types
export interface FormErrors {
  [key: string]: string;
}

// NextAuth Session Extension
declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user: User;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    user?: User;
  }
}
