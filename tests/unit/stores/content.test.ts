import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useContentStore } from '@/stores/content'

vi.mock('@/api/article', () => ({
  getArticles: vi.fn().mockResolvedValue({ data: { code: 0, data: { list: [{ id: '1', title: 'Test' }], total: 1, page: 1, pageSize: 10 } } }),
}))

vi.mock('@/api/category', () => ({
  getCategories: vi.fn().mockResolvedValue({ data: { code: 0, data: [{ id: '1', name: 'Tech', slug: 'tech', description: '', parentId: null, articleCount: 5 }] } }),
}))

vi.mock('@/api/tag', () => ({
  getTags: vi.fn().mockResolvedValue({ data: { code: 0, data: [{ id: '1', name: 'Vue', slug: 'vue', articleCount: 3 }] } }),
}))

describe('content store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetchArticles sets articles and total', async () => {
    const store = useContentStore()
    await store.fetchArticles({ page: 1, pageSize: 10 })
    expect(store.articles.length).toBe(1)
    expect(store.articlesTotal).toBe(1)
  })

  it('fetchCategories sets categories', async () => {
    const store = useContentStore()
    await store.fetchCategories()
    expect(store.categories.length).toBe(1)
    expect(store.categories[0].name).toBe('Tech')
  })

  it('fetchTags sets tags', async () => {
    const store = useContentStore()
    await store.fetchTags()
    expect(store.tags.length).toBe(1)
    expect(store.tags[0].name).toBe('Vue')
  })
})
