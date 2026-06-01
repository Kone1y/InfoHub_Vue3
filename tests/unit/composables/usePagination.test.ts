import { describe, it, expect } from 'vitest'
import { usePagination } from '@/composables/usePagination'

describe('usePagination', () => {
  it('initializes with defaults', () => {
    const { page, pageSize, total, offset } = usePagination()
    expect(page.value).toBe(1)
    expect(pageSize.value).toBe(10)
    expect(total.value).toBe(0)
    expect(offset.value).toBe(0)
  })

  it('computes correct offset', () => {
    const { page, offset } = usePagination({ page: 3, pageSize: 10 })
    expect(offset.value).toBe(20)
  })

  it('setPage updates page', () => {
    const { page, setPage } = usePagination()
    setPage(5)
    expect(page.value).toBe(5)
  })

  it('hasNext and hasPrev', () => {
    const { hasNext, hasPrev, setTotal, setPage } = usePagination({ pageSize: 2 })
    setTotal(5)
    expect(hasPrev.value).toBe(false)
    expect(hasNext.value).toBe(true)
    setPage(3)
    expect(hasPrev.value).toBe(true)
    expect(hasNext.value).toBe(false)
  })

  it('totalPages computed', () => {
    const { totalPages, setTotal } = usePagination({ pageSize: 3 })
    setTotal(10)
    expect(totalPages.value).toBe(4)
  })
})
