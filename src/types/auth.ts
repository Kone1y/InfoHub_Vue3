export interface LoginPayload {
  email: string
  password: string
  remember: boolean
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
  confirmPassword: string
  captcha: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export interface User {
  id: string
  username: string
  email: string
  avatar: string
  roles: UserRole[]
  createdAt: string
}

export type UserRole = 'admin' | 'editor' | 'user'

export interface ForgotPasswordPayload {
  email: string
}

export interface CaptchaResponse {
  captchaId: string
  captchaImage: string
}
