import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'

vi.mock('@/api/auth', () => ({
  login: vi.fn().mockResolvedValue({
    data: {
      code: 0,
      data: { accessToken: 'test-token', refreshToken: 'test-refresh', user: { id: '1', username: 'testuser', email: 'test@test.com', avatar: '', roles: ['user'], createdAt: '2026-01-01' } },
    },
  }),
  getUserInfo: vi.fn().mockResolvedValue({
    data: { code: 0, data: { id: '1', username: 'testuser', email: 'test@test.com', avatar: '', roles: ['user'], createdAt: '2026-01-01' } },
    }),
  logout: vi.fn().mockResolvedValue({ data: { code: 0, data: null } }),
}))

import { login, getUserInfo, logout } from '@/api/auth'

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('initial state is unauthenticated', () => {
    const store = useAuthStore()
    expect(store.isLoggedIn).toBe(false)
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
  })

  it('login sets token and user', async () => {
    const store = useAuthStore()
    await store.login({ email: 'test@test.com', password: '123456', remember: true })
    expect(store.isLoggedIn).toBe(true)
    expect(store.token).toBe('test-token')
    expect(store.user?.username).toBe('testuser')
  })

  it('login persists token to localStorage', async () => {
    const store = useAuthStore()
    await store.login({ email: 'test@test.com', password: '123456', remember: true })
    expect(localStorage.getItem('access_token')).toBe('test-token')
  })

  it('logout clears state', async () => {
    const store = useAuthStore()
    await store.login({ email: 'test@test.com', password: '123456', remember: true })
    await store.logout()
    expect(store.isLoggedIn).toBe(false)
    expect(store.token).toBe('')
    expect(store.user).toBeNull()
  })

  it('logout removes token from localStorage', async () => {
    const store = useAuthStore()
    await store.login({ email: 'test@test.com', password: '123456', remember: true })
    await store.logout()
    expect(localStorage.getItem('access_token')).toBeNull()
  })

  it('fetchUserInfo updates user data', async () => {
    const store = useAuthStore()
    store.token = 'test-token'
    await store.fetchUserInfo()
    expect(store.user?.username).toBe('testuser')
  })

  it('isAdmin returns true when user has admin role', async () => {
    const store = useAuthStore()
    store.token = 'test-token'
    store.user = { id: '1', username: 'admin', email: 'a@a.com', avatar: '', roles: ['admin'], createdAt: '' }
    expect(store.isAdmin).toBe(true)
  })

  it('isAdmin returns false for regular user', async () => {
    const store = useAuthStore()
    store.token = 'test-token'
    store.user = { id: '1', username: 'user', email: 'u@u.com', avatar: '', roles: ['user'], createdAt: '' }
    expect(store.isAdmin).toBe(false)
  })
})
