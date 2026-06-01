import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { LocaleType } from '@/types/common'

export const useAppStore = defineStore('app', () => {
  const locale = ref<LocaleType>((localStorage.getItem('locale') as LocaleType) || 'zh-CN')
  const sidebarCollapsed = ref(false)
  const loading = ref(false)

  function setLocale(lang: LocaleType) {
    locale.value = lang
    localStorage.setItem('locale', lang)
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setLoading(val: boolean) {
    loading.value = val
  }

  return { locale, sidebarCollapsed, loading, setLocale, toggleSidebar, setLoading }
}, {
  persist: true,
})
