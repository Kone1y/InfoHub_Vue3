import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from '@/stores/theme'

describe('theme store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    document.documentElement.classList.remove('dark')
    localStorage.clear()
  })

  it('defaults to auto mode', () => {
    const store = useThemeStore()
    expect(store.mode).toBe('auto')
  })

  it('applies dark class when set to dark mode', () => {
    const store = useThemeStore()
    store.setTheme('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(store.isDark).toBe(true)
  })

  it('removes dark class when set to light mode', () => {
    const store = useThemeStore()
    store.setTheme('dark')
    store.setTheme('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(store.isDark).toBe(false)
  })

  it('toggle switches between light and dark', () => {
    const store = useThemeStore()
    store.setTheme('light')
    store.toggleTheme()
    expect(store.mode).toBe('dark')
    store.toggleTheme()
    expect(store.mode).toBe('light')
  })

  it('persists mode to localStorage', () => {
    const store = useThemeStore()
    store.setTheme('dark')
    expect(localStorage.getItem('theme-mode')).toBe('dark')
  })
})
