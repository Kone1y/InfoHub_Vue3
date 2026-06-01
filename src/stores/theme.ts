import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ThemeMode } from '@/types/common'

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>((localStorage.getItem('theme-mode') as ThemeMode) || 'auto')

  function getEffectiveDark(m: ThemeMode): boolean {
    if (m === 'dark') return true
    if (m === 'light') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  function applyTheme(m: ThemeMode) {
    document.documentElement.classList.toggle('dark', getEffectiveDark(m))
  }

  const isDark = computed(() => getEffectiveDark(mode.value))

  function setTheme(m: ThemeMode) {
    mode.value = m
    localStorage.setItem('theme-mode', m)
    applyTheme(m)
  }

  function toggleTheme() {
    setTheme(mode.value === 'light' ? 'dark' : 'light')
  }

  applyTheme(mode.value)

  return { mode, isDark, setTheme, toggleTheme }
}, {
  persist: true,
})
