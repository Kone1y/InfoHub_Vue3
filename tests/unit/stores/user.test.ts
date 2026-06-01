import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '@/stores/user'

vi.mock('@/api/user', () => ({
  getUserProfile: vi.fn().mockResolvedValue({
    data: { code: 0, data: { id: '1', username: 'test', avatar: '', bio: 'Hello', roles: ['user'], articleCount: 10, followerCount: 5, followingCount: 3, createdAt: '2026-01-01' } },
  }),
  getFavorites: vi.fn().mockResolvedValue({
    data: { code: 0, data: { list: [{ id: '1', articleId: 'a1', title: 'Test', excerpt: '', cover: '', authorName: 'test', createdAt: '' }], total: 1, page: 1, pageSize: 10 } },
  }),
  getHistory: vi.fn().mockResolvedValue({
    data: { code: 0, data: { list: [{ id: '1', articleId: 'a1', title: 'Test', excerpt: '', cover: '', readAt: '' }], total: 1, page: 1, pageSize: 10 } },
  }),
}))

describe('user store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetchProfile sets profile data', async () => {
    const store = useUserStore()
    await store.fetchProfile('test')
    expect(store.profile?.username).toBe('test')
    expect(store.profile?.followerCount).toBe(5)
  })

  it('fetchFavorites sets favorites list', async () => {
    const store = useUserStore()
    await store.fetchFavorites(1, 10)
    expect(store.favorites.length).toBe(1)
    expect(store.favoritesTotal).toBe(1)
  })

  it('fetchHistory sets history list', async () => {
    const store = useUserStore()
    await store.fetchHistory(1, 10)
    expect(store.history.length).toBe(1)
    expect(store.historyTotal).toBe(1)
  })
})
