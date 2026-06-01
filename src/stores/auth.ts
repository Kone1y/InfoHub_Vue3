import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginPayload } from '@/types/auth'
import * as authApi from '@/api/auth'
import { setToken, removeToken } from '@/utils/storage'

export const useAuthStore = defineStore('auth', () => {
  const token = ref('')
  const user = ref<User | null>(null)

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.roles.includes('admin') ?? false)
  const isEditor = computed(() => user.value?.roles.includes('editor') ?? false)

  async function login(payload: LoginPayload) {
    const res = await authApi.login(payload)
    const data = res.data.data
    token.value = data.accessToken
    user.value = data.user
    setToken(data.accessToken)
    if (payload.remember) {
      localStorage.setItem('refresh_token', data.refreshToken)
    }
  }

  async function fetchUserInfo() {
    const res = await authApi.getUserInfo()
    user.value = res.data.data
  }

  async function logout() {
    try {
      await authApi.logout()
    } finally {
      token.value = ''
      user.value = null
      removeToken()
    }
  }

  function hasRole(role: string) {
    return user.value?.roles.includes(role) ?? false
  }

  return { token, user, isLoggedIn, isAdmin, isEditor, login, fetchUserInfo, logout, hasRole }
}, {
  persist: {
    pick: ['token', 'user'],
  },
})
