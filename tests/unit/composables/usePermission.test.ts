import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePermission } from '@/composables/usePermission'
import { useAuthStore } from '@/stores/auth'

function mockAuthStore(user: { id: string; username: string; email: string; avatar: string; roles: string[]; createdAt: string } | null) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const store = useAuthStore()
  store.token = user ? 'token' : ''
  store.user = user
  return store
}

describe('usePermission', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('isAdmin returns true for admin user', () => {
    mockAuthStore({ id: '1', username: 'admin', email: '', avatar: '', roles: ['admin'], createdAt: '' })
    const { isAdmin } = usePermission()
    expect(isAdmin.value).toBe(true)
  })

  it('isAdmin returns false for regular user', () => {
    mockAuthStore({ id: '1', username: 'user', email: '', avatar: '', roles: ['user'], createdAt: '' })
    const { isAdmin } = usePermission()
    expect(isAdmin.value).toBe(false)
  })

  it('isAdmin returns false when not logged in', () => {
    mockAuthStore(null)
    const { isAdmin } = usePermission()
    expect(isAdmin.value).toBe(false)
  })

  it('isEditor returns true for editor user', () => {
    mockAuthStore({ id: '1', username: 'editor', email: '', avatar: '', roles: ['editor'], createdAt: '' })
    const { isEditor } = usePermission()
    expect(isEditor.value).toBe(true)
  })

  it('hasRole checks specific role', () => {
    mockAuthStore({ id: '1', username: 'admin', email: '', avatar: '', roles: ['admin', 'editor'], createdAt: '' })
    const { hasRole } = usePermission()
    expect(hasRole('admin')).toBe(true)
    expect(hasRole('editor')).toBe(true)
    expect(hasRole('user')).toBe(false)
  })

  it('can returns true when user has any of required roles', () => {
    mockAuthStore({ id: '1', username: 'editor', email: '', avatar: '', roles: ['editor'], createdAt: '' })
    const { can } = usePermission()
    expect(can(['admin', 'editor'])).toBe(true)
    expect(can(['admin'])).toBe(false)
  })
})
