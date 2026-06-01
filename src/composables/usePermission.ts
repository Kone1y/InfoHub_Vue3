import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

export function usePermission() {
  const authStore = useAuthStore()

  const isAdmin = computed(() => authStore.hasRole('admin'))
  const isEditor = computed(() => authStore.hasRole('editor'))
  const isUser = computed(() => authStore.hasRole('user'))

  function hasRole(role: string): boolean {
    return authStore.hasRole(role)
  }

  function can(roles: string[]): boolean {
    return roles.some((role) => authStore.hasRole(role))
  }

  return { isAdmin, isEditor, isUser, hasRole, can }
}
