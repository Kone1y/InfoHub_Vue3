import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MediaFile } from '@/types/media'
import * as uploadApi from '@/api/upload'

export const useMediaStore = defineStore('media', () => {
  const files = ref<MediaFile[]>([])
  const total = ref(0)
  const loading = ref(false)
  const selectedIds = ref<Set<string>>(new Set())
  const selectedCount = computed(() => selectedIds.value.size)

  async function fetchFiles(type?: string, keyword?: string) {
    loading.value = true
    try { const res = await uploadApi.getMediaFiles({ type, keyword }); files.value = res.data.data.list; total.value = res.data.data.total }
    finally { loading.value = false }
  }

  function toggleSelect(id: string) { if (selectedIds.value.has(id)) selectedIds.value.delete(id); else selectedIds.value.add(id) }
  function selectAll() { files.value.forEach((f) => selectedIds.value.add(f.id)) }
  function clearSelection() { selectedIds.value.clear() }
  async function deleteSelected() { if (selectedIds.value.size === 0) return; await uploadApi.bulkDeleteMedia([...selectedIds.value]); selectedIds.value.clear(); await fetchFiles() }

  return { files, total, loading, selectedIds, selectedCount, fetchFiles, toggleSelect, selectAll, clearSelection, deleteSelected }
})
