import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export function useAuth() {
  const authStore = useAuthStore()
  const route = useRoute()
  const router = useRouter()

  const redirectUrl = computed(() => (route.query.redirect as string) || '/')

  async function login(payload: Parameters<typeof authStore.login>[0]) {
    await authStore.login(payload)
    router.push(redirectUrl.value)
  }

  async function logout() {
    await authStore.logout()
    router.push('/')
  }

  return {
    isLoggedIn: computed(() => authStore.isLoggedIn),
    user: computed(() => authStore.user),
    isAdmin: computed(() => authStore.isAdmin),
    login,
    logout,
  }
}
