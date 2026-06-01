import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useMediaStore } from '@/stores/media'

vi.mock('@/api/upload', () => ({
  getMediaFiles: vi.fn().mockResolvedValue({ data: { code: 0, data: { list: [{ id: '1', name: 'test.png', url: '/img/test.png', thumbnailUrl: '/img/thumb/test.png', type: 'image', mimeType: 'image/png', size: 1024, createdAt: '2026-01-01' }], total: 1 } } }),
  deleteMediaFile: vi.fn().mockResolvedValue({ data: { code: 0, data: null } }),
  bulkDeleteMedia: vi.fn().mockResolvedValue({ data: { code: 0, data: null } }),
}))

describe('media store', () => {
  beforeEach(() => { setActivePinia(createPinia()); vi.clearAllMocks() })

  it('fetchFiles sets media list', async () => {
    const store = useMediaStore()
    await store.fetchFiles()
    expect(store.files.length).toBe(1)
    expect(store.files[0].name).toBe('test.png')
  })

  it('toggleSelect toggles file selection', () => {
    const store = useMediaStore()
    store.toggleSelect('1')
    expect(store.selectedIds.has('1')).toBe(true)
    store.toggleSelect('1')
    expect(store.selectedIds.has('1')).toBe(false)
  })

  it('selectedCount returns correct count', () => {
    const store = useMediaStore()
    store.toggleSelect('1')
    store.toggleSelect('2')
    expect(store.selectedCount).toBe(2)
  })
})
