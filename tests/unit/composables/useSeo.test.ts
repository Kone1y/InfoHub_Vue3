import { describe, it, expect, beforeEach } from 'vitest'
import { useSeo } from '@/composables/useSeo'

describe('useSeo', () => {
  beforeEach(() => {
    document.title = ''
    document.querySelectorAll('meta[name^="og:"], meta[property^="og:"], meta[name="description"], meta[name="keywords"]').forEach((el) => el.remove())
  })

  it('sets document title', () => {
    const { setSeo } = useSeo()
    setSeo({ title: 'Test Page' })
    expect(document.title).toContain('Test Page')
  })

  it('sets description meta', () => {
    const { setSeo } = useSeo()
    setSeo({ description: 'Test description' })
    const meta = document.querySelector('meta[name="description"]') as HTMLMetaElement
    expect(meta?.getAttribute('content')).toBe('Test description')
  })

  it('sets keywords meta', () => {
    const { setSeo } = useSeo()
    setSeo({ keywords: 'vue,typescript' })
    const meta = document.querySelector('meta[name="keywords"]') as HTMLMetaElement
    expect(meta?.getAttribute('content')).toBe('vue,typescript')
  })

  it('sets Open Graph tags', () => {
    const { setSeo } = useSeo()
    setSeo({ title: 'Test', description: 'Desc', image: 'https://example.com/img.png', type: 'article' })
    const ogTitle = document.querySelector('meta[property="og:title"]') as HTMLMetaElement
    expect(ogTitle?.getAttribute('content')).toBe('Test')
    const ogImage = document.querySelector('meta[property="og:image"]') as HTMLMetaElement
    expect(ogImage?.getAttribute('content')).toBe('https://example.com/img.png')
  })

  it('uses default site name suffix', () => {
    const { setSeo } = useSeo()
    setSeo({ title: 'Test' })
    expect(document.title).toBe('Test - InfoHub')
  })
})
