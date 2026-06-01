import { ref } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import * as searchApi from '@/api/search'
import type { SearchResult } from '@/types/comment'

export function useSearch() {
  const results = ref<SearchResult[]>([])
  const total = ref(0)
  const loading = ref(false)
  const query = ref('')

  const doSearch = useDebounceFn(async (q: string, params?: { category?: string; sort?: string }) => {
    if (!q.trim()) { results.value = []; total.value = 0; return }
    loading.value = true
    query.value = q.trim()
    try {
      const res = await searchApi.search({ q: q.trim(), ...params })
      results.value = res.data.data.list
      total.value = res.data.data.total
    } finally {
      loading.value = false
    }
  }, 300)

  function clear() { results.value = []; total.value = 0; query.value = '' }

  return { results, total, loading, query, doSearch, clear }
}
