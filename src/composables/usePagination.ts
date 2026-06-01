import { ref, computed } from 'vue'

interface PaginationOptions {
  page?: number
  pageSize?: number
  total?: number
}

export function usePagination(options: PaginationOptions = {}) {
  const page = ref(options.page ?? 1)
  const pageSize = ref(options.pageSize ?? 10)
  const total = ref(options.total ?? 0)

  const offset = computed(() => (page.value - 1) * pageSize.value)
  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))
  const hasNext = computed(() => page.value < totalPages.value)
  const hasPrev = computed(() => page.value > 1)

  function setPage(p: number) { page.value = p }
  function setTotal(t: number) { total.value = t }
  function reset() { page.value = 1; total.value = 0 }

  return { page, pageSize, total, offset, totalPages, hasNext, hasPrev, setPage, setTotal, reset }
}
