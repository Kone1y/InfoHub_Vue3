import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import i18n from '@/i18n'
import { ElMessage } from 'element-plus'

const whitelist = ['/', '/login', '/register', '/forgot-password', '/404']

export function setupRouterGuards(router: Router) {
  router.beforeEach(async (to, _from, next) => {
    const title = to.meta.title as string | undefined
    document.title = title ? `${title} - InfoHub` : 'InfoHub'

    const authStore = useAuthStore()

    if (whitelist.includes(to.path)) {
      next()
      return
    }

    if (to.meta.auth && !authStore.isLoggedIn) {
      ElMessage.error(i18n.global.t('auth.errors.unauthorized'))
      next({ path: '/login', query: { redirect: to.fullPath } })
      return
    }

    if (to.meta.roles) {
      const roles = to.meta.roles as string[]
      const hasRole = roles.some((role) => authStore.hasRole(role))
      if (!hasRole) {
        ElMessage.error(i18n.global.t('auth.errors.forbidden'))
        next('/')
        return
      }
    }

    next()
  })
}
