import request from './request'
import type { ApiResponse } from '@/types/api'
import type { AuthResponse, LoginPayload, RegisterPayload, ForgotPasswordPayload, CaptchaResponse } from '@/types/auth'

export function login(payload: LoginPayload) {
  return request.post<ApiResponse<AuthResponse>>('/auth/login', payload)
}

export function register(payload: RegisterPayload) {
  return request.post<ApiResponse<AuthResponse>>('/auth/register', payload)
}

export function getCaptcha() {
  return request.get<ApiResponse<CaptchaResponse>>('/auth/captcha')
}

export function forgotPassword(payload: ForgotPasswordPayload) {
  return request.post<ApiResponse<null>>('/auth/forgot-password', payload)
}

export function getUserInfo() {
  return request.get<ApiResponse<AuthResponse['user']>>('/auth/me')
}

export function logout() {
  return request.post<ApiResponse<null>>('/auth/logout')
}

export function getGithubOAuthUrl() {
  const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID || ''
  const redirectUri = encodeURIComponent(`${window.location.origin}/login`)
  return `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}`
}

export function getGoogleOAuthUrl() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  const redirectUri = encodeURIComponent(`${window.location.origin}/login`)
  const scope = encodeURIComponent('openid email profile')
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`
}
