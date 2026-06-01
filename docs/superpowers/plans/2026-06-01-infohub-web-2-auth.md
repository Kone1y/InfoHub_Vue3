# Phase 2: 用户认证体系 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现完整的用户认证体系，包括注册、登录、JWT 令牌管理、OAuth 第三方登录和路由守卫。

**Architecture:** Axios 请求拦截器自动注入 Bearer Token，响应拦截器处理 401 自动刷新。Pinia auth store 管理认证状态并持久化。Vue Router beforeEach 守卫按 meta.auth 和 meta.roles 控制页面访问。OAuth 构建授权 URL 跳转到 GitHub/Google。

**Tech Stack:** Vue 3 · Pinia · Vue Router · Axios · vue-i18n · Element Plus

---

## 文件结构

```
src/
├── api/
│   ├── request.ts              # Axios 实例 + 拦截器
│   └── auth.ts                 # 认证 API
├── stores/
│   └── auth.ts                 # 认证状态管理
├── types/
│   ├── auth.ts                 # 认证相关类型
│   └── api.ts                  # API 通用响应类型
├── views/
│   ├── LoginView.vue
│   ├── RegisterView.vue
│   └── ForgotPassword.vue
├── components/
│   └── auth/
│       ├── OAuthButtons.vue
│       └── CaptchaInput.vue
├── composables/
│   └── useAuth.ts
├── router/
│   └── guards.ts
├── i18n/locales/
│   ├── zh-CN.ts                # 追加 auth 键
│   └── en-US.ts                # 追加 auth 键
tests/unit/
    └── stores/
        └── auth.test.ts
```

---

## Task 1: 定义认证类型

**Files:**
- Create: `src/types/auth.ts`
- Create: `src/types/api.ts`

- [ ] **Step 1: 创建认证类型**

`src/types/auth.ts`:
```typescript
export interface LoginPayload {
  email: string
  password: string
  remember: boolean
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
  confirmPassword: string
  captcha: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export interface User {
  id: string
  username: string
  email: string
  avatar: string
  roles: UserRole[]
  createdAt: string
}

export type UserRole = 'admin' | 'editor' | 'user'

export interface ForgotPasswordPayload {
  email: string
}

export interface CaptchaResponse {
  captchaId: string
  captchaImage: string
}
```

- [ ] **Step 2: 创建 API 通用类型**

`src/types/api.ts`:
```typescript
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export interface PaginatedData<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/types/auth.ts src/types/api.ts && git commit -m "feat(auth): add auth and API type definitions"
```

---

## Task 2: 扩展 i18n 语言包

**Files:**
- Modify: `src/i18n/locales/zh-CN.ts`
- Modify: `src/i18n/locales/en-US.ts`

- [ ] **Step 1: 在 zh-CN.ts 追加认证相关键**

在 `src/i18n/locales/zh-CN.ts` 的 export default 对象中追加：
```typescript
  auth: {
    login: '登录',
    register: '注册',
    logout: '退出登录',
    forgotPassword: '忘记密码',
    email: '邮箱',
    password: '密码',
    confirmPassword: '确认密码',
    username: '用户名',
    captcha: '验证码',
    captchaPlaceholder: '请输入验证码',
    refreshCaptcha: '换一张',
    rememberMe: '记住我',
    noAccount: '还没有账号？',
    hasAccount: '已有账号？',
    goLogin: '去登录',
    goRegister: '去注册',
    resetPassword: '重置密码',
    sendResetLink: '发送重置链接',
    resetEmailSent: '重置链接已发送到您的邮箱',
    loginSuccess: '登录成功',
    registerSuccess: '注册成功',
    oauthGithub: '使用 GitHub 登录',
    oauthGoogle: '使用 Google 登录',
    validation: {
      emailRequired: '请输入邮箱',
      emailInvalid: '邮箱格式不正确',
      passwordRequired: '请输入密码',
      passwordMin: '密码长度至少6位',
      passwordMismatch: '两次密码不一致',
      usernameRequired: '请输入用户名',
      usernameMin: '用户名长度至少2位',
      usernameMax: '用户名长度最多20位',
      captchaRequired: '请输入验证码',
    },
    errors: {
      loginFailed: '登录失败，请检查邮箱和密码',
      registerFailed: '注册失败',
      emailExists: '该邮箱已被注册',
      captchaError: '验证码错误',
      tokenExpired: '登录已过期，请重新登录',
      unauthorized: '请先登录',
      forbidden: '您没有权限访问此页面',
    },
  },
```

- [ ] **Step 2: 在 en-US.ts 追加认证相关键**

在 `src/i18n/locales/en-US.ts` 的 export default 对象中追加：
```typescript
  auth: {
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    forgotPassword: 'Forgot Password',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    username: 'Username',
    captcha: 'Captcha',
    captchaPlaceholder: 'Enter captcha',
    refreshCaptcha: 'Refresh',
    rememberMe: 'Remember me',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    goLogin: 'Go to Login',
    goRegister: 'Go to Register',
    resetPassword: 'Reset Password',
    sendResetLink: 'Send Reset Link',
    resetEmailSent: 'Reset link has been sent to your email',
    loginSuccess: 'Login successful',
    registerSuccess: 'Registration successful',
    oauthGithub: 'Login with GitHub',
    oauthGoogle: 'Login with Google',
    validation: {
      emailRequired: 'Please enter your email',
      emailInvalid: 'Invalid email format',
      passwordRequired: 'Please enter your password',
      passwordMin: 'Password must be at least 6 characters',
      passwordMismatch: 'Passwords do not match',
      usernameRequired: 'Please enter your username',
      usernameMin: 'Username must be at least 2 characters',
      usernameMax: 'Username must be at most 20 characters',
      captchaRequired: 'Please enter the captcha',
    },
    errors: {
      loginFailed: 'Login failed, please check your email and password',
      registerFailed: 'Registration failed',
      emailExists: 'This email is already registered',
      captchaError: 'Incorrect captcha',
      tokenExpired: 'Session expired, please log in again',
      unauthorized: 'Please log in first',
      forbidden: 'You do not have permission to access this page',
    },
  },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/i18n/locales/ && git commit -m "feat(i18n): add auth-related translation keys for zh-CN and en-US"
```

---

## Task 3: 配置 Axios 请求实例与拦截器

**Files:**
- Create: `src/api/request.ts`

- [ ] **Step 1: 创建 Axios 请求实例**

`src/api/request.ts`:
```typescript
import axios from 'axios'
import type { ApiResponse } from '@/types/api'
import { getToken, getRefreshToken, setToken, removeToken } from '@/utils/storage'
import { ElMessage } from 'element-plus'
import router from '@/router'
import i18n from '@/i18n'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

let isRefreshing = false
let pendingRequests: Array<(token: string) => void> = []

request.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => {
    const data = response.data as ApiResponse
    if (data.code !== 0) {
      ElMessage.error(data.message || i18n.global.t('common.error'))
      return Promise.reject(new Error(data.message))
    }
    return response
  },
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      if (isRefreshing) {
        return new Promise((resolve) => {
          pendingRequests.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            resolve(request(originalRequest))
          })
        })
      }

      isRefreshing = true
      try {
        const refreshToken = getRefreshToken()
        if (!refreshToken) throw new Error('No refresh token')
        const { data } = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/auth/refresh`, { refreshToken })
        const newToken = (data as ApiResponse<{ accessToken: string }>).data.accessToken
        setToken(newToken)
        pendingRequests.forEach((cb) => cb(newToken))
        pendingRequests = []
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return request(originalRequest)
      } catch {
        removeToken()
        router.push('/login')
        ElMessage.error(i18n.global.t('auth.errors.tokenExpired'))
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }

    if (error.response?.status === 403) {
      ElMessage.error(i18n.global.t('auth.errors.forbidden'))
    }

    return Promise.reject(error)
  }
)

export default request
```

- [ ] **Step 2: 在 storage.ts 中添加 getRefreshToken**

在 `src/utils/storage.ts` 中添加：
```typescript
export function getRefreshToken(): string | null {
  return localStorage.getItem('refresh_token')
}
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/api/request.ts src/utils/storage.ts && git commit -m "feat(api): add Axios instance with JWT interceptors and token refresh"
```

---

## Task 4: 创建认证 API 层

**Files:**
- Create: `src/api/auth.ts`

- [ ] **Step 1: 创建认证 API**

`src/api/auth.ts`:
```typescript
import request from './request'
import type { ApiResponse } from '@/types/api'
import type { AuthResponse, LoginPayload, RegisterPayload, ForgotPasswordPayload, CaptchaResponse } from '@/types/auth'

export function login(payload: LoginPayload) {
  return request.post<ApiResponse<AuthResponse>>('/auth/login', payload)
}

export function register(payload: RegisterPayload) {
  return request.post<ApiResponse<AuthResponse>>('/auth/register', payload)
}

export function getCaptcha() {
  return request.get<ApiResponse<CaptchaResponse>>('/auth/captcha')
}

export function forgotPassword(payload: ForgotPasswordPayload) {
  return request.post<ApiResponse<null>>('/auth/forgot-password', payload)
}

export function refreshToken(refreshToken: string) {
  return request.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', { refreshToken })
}

export function getUserInfo() {
  return request.get<ApiResponse<AuthResponse['user']>>('/auth/me')
}

export function logout() {
  return request.post<ApiResponse<null>>('/auth/logout')
}

export function getGithubOAuthUrl() {
  const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID || ''
  const redirectUri = encodeURIComponent(`${window.location.origin}/login`)
  return `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}`
}

export function getGoogleOAuthUrl() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  const redirectUri = encodeURIComponent(`${window.location.origin}/login`)
  const scope = encodeURIComponent('openid email profile')
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`
}
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/api/auth.ts && git commit -m "feat(api): add auth API layer with login, register, OAuth URL builders"
```

---

## Task 5: 创建 Auth Store (TDD)

**Files:**
- Create: `src/stores/auth.ts`
- Create: `tests/unit/stores/auth.test.ts`

- [ ] **Step 1: 编写 auth store 测试**

`tests/unit/stores/auth.test.ts`:
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'

vi.mock('@/api/auth', () => ({
  login: vi.fn().mockResolvedValue({
    data: {
      code: 0,
      data: { accessToken: 'test-token', refreshToken: 'test-refresh', user: { id: '1', username: 'testuser', email: 'test@test.com', avatar: '', roles: ['user'], createdAt: '2026-01-01' } }
    }
  }),
  getUserInfo: vi.fn().mockResolvedValue({
    data: { code: 0, data: { id: '1', username: 'testuser', email: 'test@test.com', avatar: '', roles: ['user'], createdAt: '2026-01-01' } }
  }),
  logout: vi.fn().mockResolvedValue({ data: { code: 0, data: null } }),
}))

import { login, getUserInfo, logout } from '@/api/auth'

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('initial state is unauthenticated', () => {
    const store = useAuthStore()
    expect(store.isLoggedIn).toBe(false)
    expect(store.user).toBeNull()
    expect(store.token).toBe('')
  })

  it('login sets token and user', async () => {
    const store = useAuthStore()
    await store.login({ email: 'test@test.com', password: '123456', remember: true })
    expect(store.isLoggedIn).toBe(true)
    expect(store.token).toBe('test-token')
    expect(store.user?.username).toBe('testuser')
  })

  it('login persists token to localStorage', async () => {
    const store = useAuthStore()
    await store.login({ email: 'test@test.com', password: '123456', remember: true })
    expect(localStorage.getItem('access_token')).toBe('test-token')
  })

  it('logout clears state', async () => {
    const store = useAuthStore()
    await store.login({ email: 'test@test.com', password: '123456', remember: true })
    await store.logout()
    expect(store.isLoggedIn).toBe(false)
    expect(store.token).toBe('')
    expect(store.user).toBeNull()
  })

  it('logout removes token from localStorage', async () => {
    const store = useAuthStore()
    await store.login({ email: 'test@test.com', password: '123456', remember: true })
    await store.logout()
    expect(localStorage.getItem('access_token')).toBeNull()
  })

  it('fetchUserInfo updates user data', async () => {
    const store = useAuthStore()
    store.token = 'test-token'
    await store.fetchUserInfo()
    expect(store.user?.username).toBe('testuser')
  })

  it('isAdmin returns true when user has admin role', async () => {
    const store = useAuthStore()
    store.token = 'test-token'
    store.user = { id: '1', username: 'admin', email: 'a@a.com', avatar: '', roles: ['admin'], createdAt: '' }
    expect(store.isAdmin).toBe(true)
  })

  it('isAdmin returns false for regular user', async () => {
    const store = useAuthStore()
    store.token = 'test-token'
    store.user = { id: '1', username: 'user', email: 'u@u.com', avatar: '', roles: ['user'], createdAt: '' }
    expect(store.isAdmin).toBe(false)
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/auth.test.ts
```

Expected: FAIL — module not found

- [ ] **Step 3: 实现 auth store**

`src/stores/auth.ts`:
```typescript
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
```

- [ ] **Step 4: 运行测试验证通过**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/auth.test.ts
```

Expected: 8 tests passed

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/stores/auth.ts tests/unit/stores/auth.test.ts && git commit -m "feat(auth): add Pinia auth store with TDD tests"
```

---

## Task 6: 配置路由守卫

**Files:**
- Create: `src/router/guards.ts`
- Modify: `src/router/index.ts`

- [ ] **Step 1: 创建路由守卫**

`src/router/guards.ts`:
```typescript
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
```

- [ ] **Step 2: 在 router/index.ts 中引入守卫并添加登录/注册路由**

修改 `src/router/index.ts`，在路由定义中追加：
```typescript
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { title: '注册' },
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/ForgotPassword.vue'),
    meta: { title: '重置密码' },
  },
```

在 `export default router` 之前添加：
```typescript
import { setupRouterGuards } from './guards'
setupRouterGuards(router)
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/router/ && git commit -m "feat(router): add auth route guards with whitelist, role check and redirect"
```

---

## Task 7: 创建 useAuth 组合式函数

**Files:**
- Create: `src/composables/useAuth.ts`

- [ ] **Step 1: 创建 useAuth composable**

`src/composables/useAuth.ts`:
```typescript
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
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/composables/useAuth.ts && git commit -m "feat(auth): add useAuth composable with redirect support"
```

---

## Task 8: 创建 OAuthButtons 组件

**Files:**
- Create: `src/components/auth/OAuthButtons.vue`

- [ ] **Step 1: 创建 OAuth 按钮组件**

`src/components/auth/OAuthButtons.vue`:
```vue
<template>
  <div class="oauth-buttons">
    <el-divider>{{ $t('common.more') }}</el-divider>
    <div class="btn-group">
      <el-button @click="handleGithubLogin">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        {{ $t('auth.oauthGithub') }}
      </el-button>
      <el-button @click="handleGoogleLogin">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        {{ $t('auth.oauthGoogle') }}
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getGithubOAuthUrl, getGoogleOAuthUrl } from '@/api/auth'

function handleGithubLogin() {
  window.location.href = getGithubOAuthUrl()
}

function handleGoogleLogin() {
  window.location.href = getGoogleOAuthUrl()
}
</script>

<style scoped lang="scss">
.oauth-buttons {
  .btn-group {
    display: flex;
    gap: $spacing-md;
    justify-content: center;
  }

  .el-button {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/auth/OAuthButtons.vue && git commit -m "feat(auth): add OAuth login buttons for GitHub and Google"
```

---

## Task 9: 创建 CaptchaInput 组件

**Files:**
- Create: `src/components/auth/CaptchaInput.vue`

- [ ] **Step 1: 创建验证码输入组件**

`src/components/auth/CaptchaInput.vue`:
```vue
<template>
  <div class="captcha-input">
    <el-input
      :model-value="modelValue"
      :placeholder="$t('auth.captchaPlaceholder')"
      @update:model-value="$emit('update:modelValue', $event)"
    >
      <template #append>
        <img
          v-if="captchaImage"
          :src="captchaImage"
          :alt="$t('auth.captcha')"
          class="captcha-image"
          @click="refreshCaptcha"
        />
        <el-button v-else :loading="loading" link @click="refreshCaptcha">
          {{ $t('auth.refreshCaptcha') }}
        </el-button>
      </template>
    </el-input>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getCaptcha } from '@/api/auth'

defineProps<{
  modelValue: string
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()

const captchaImage = ref('')
const captchaId = ref('')
const loading = ref(false)

async function refreshCaptcha() {
  loading.value = true
  try {
    const res = await getCaptcha()
    captchaImage.value = res.data.data.captchaImage
    captchaId.value = res.data.data.captchaId
  } finally {
    loading.value = false
  }
}

onMounted(refreshCaptcha)

defineExpose({ captchaId })
</script>

<style scoped lang="scss">
.captcha-image {
  height: 32px;
  cursor: pointer;
  border-radius: $border-radius-sm;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/auth/CaptchaInput.vue && git commit -m "feat(auth): add captcha input component with refresh"
```

---

## Task 10: 创建登录页面

**Files:**
- Create: `src/views/LoginView.vue`

- [ ] **Step 1: 创建登录视图**

`src/views/LoginView.vue`:
```vue
<template>
  <div class="login-view">
    <el-card class="login-card">
      <h2>{{ $t('auth.login') }}</h2>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleLogin">
        <el-form-item prop="email">
          <el-input v-model="form.email" :placeholder="$t('auth.email')" prefix-icon="Message" size="large" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" :placeholder="$t('auth.password')" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <el-form-item>
          <div class="form-extra">
            <el-checkbox v-model="form.remember">{{ $t('auth.rememberMe') }}</el-checkbox>
            <router-link to="/forgot-password">{{ $t('auth.forgotPassword') }}</router-link>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" native-type="submit" class="login-btn">
            {{ $t('auth.login') }}
          </el-button>
        </el-form-item>
      </el-form>
      <OAuthButtons />
      <p class="switch-link">
        {{ $t('auth.noAccount') }}
        <router-link to="/register">{{ $t('auth.goRegister') }}</router-link>
      </p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import OAuthButtons from '@/components/auth/OAuthButtons.vue'
import { useAuth } from '@/composables/useAuth'

const { t } = useI18n()
const { login } = useAuth()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  email: '',
  password: '',
  remember: false,
})

const rules: FormRules = {
  email: [
    { required: true, message: () => t('auth.validation.emailRequired'), trigger: 'blur' },
    { type: 'email', message: () => t('auth.validation.emailInvalid'), trigger: 'blur' },
  ],
  password: [
    { required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' },
    { min: 6, message: () => t('auth.validation.passwordMin'), trigger: 'blur' },
  ],
}

async function handleLogin() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await login({ email: form.email, password: form.password, remember: form.remember })
    ElMessage.success(t('auth.loginSuccess'))
  } catch {
    ElMessage.error(t('auth.errors.loginFailed'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.login-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - var(--app-header-height) - 80px);
  padding: $spacing-lg;
}

.login-card {
  width: 100%;
  max-width: 420px;

  h2 { text-align: center; margin-bottom: $spacing-lg; }
}

.form-extra {
  display: flex;
  justify-content: space-between;
  width: 100%;
  align-items: center;

  a { font-size: 0.85rem; }
}

.login-btn {
  width: 100%;
}

.switch-link {
  text-align: center;
  margin-top: $spacing-md;
  font-size: 0.9rem;
  color: var(--el-text-color-secondary);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/LoginView.vue && git commit -m "feat(auth): add login page with form validation and OAuth buttons"
```

---

## Task 11: 创建注册页面

**Files:**
- Create: `src/views/RegisterView.vue`

- [ ] **Step 1: 创建注册视图**

`src/views/RegisterView.vue`:
```vue
<template>
  <div class="register-view">
    <el-card class="register-card">
      <h2>{{ $t('auth.register') }}</h2>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleRegister">
        <el-form-item prop="username">
          <el-input v-model="form.username" :placeholder="$t('auth.username')" prefix-icon="User" size="large" />
        </el-form-item>
        <el-form-item prop="email">
          <el-input v-model="form.email" :placeholder="$t('auth.email')" prefix-icon="Message" size="large" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" :placeholder="$t('auth.password')" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" :placeholder="$t('auth.confirmPassword')" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <el-form-item prop="captcha">
          <CaptchaInput v-model="form.captcha" ref="captchaRef" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" native-type="submit" class="register-btn">
            {{ $t('auth.register') }}
          </el-button>
        </el-form-item>
      </el-form>
      <p class="switch-link">
        {{ $t('auth.hasAccount') }}
        <router-link to="/login">{{ $t('auth.goLogin') }}</router-link>
      </p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { register } from '@/api/auth'
import CaptchaInput from '@/components/auth/CaptchaInput.vue'

const { t } = useI18n()
const router = useRouter()
const formRef = ref<FormInstance>()
const captchaRef = ref<InstanceType<typeof CaptchaInput>>()
const loading = ref(false)

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  captcha: '',
})

const validateConfirmPassword = (_rule: unknown, value: string, callback: (err?: Error) => void) => {
  if (value !== form.password) {
    callback(new Error(t('auth.validation.passwordMismatch')))
  } else {
    callback()
  }
}

const rules: FormRules = {
  username: [
    { required: true, message: () => t('auth.validation.usernameRequired'), trigger: 'blur' },
    { min: 2, max: 20, message: () => t('auth.validation.usernameMin'), trigger: 'blur' },
  ],
  email: [
    { required: true, message: () => t('auth.validation.emailRequired'), trigger: 'blur' },
    { type: 'email', message: () => t('auth.validation.emailInvalid'), trigger: 'blur' },
  ],
  password: [
    { required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' },
    { min: 6, message: () => t('auth.validation.passwordMin'), trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
  captcha: [
    { required: true, message: () => t('auth.validation.captchaRequired'), trigger: 'blur' },
  ],
}

async function handleRegister() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await register({
      username: form.username,
      email: form.email,
      password: form.password,
      confirmPassword: form.confirmPassword,
      captcha: form.captcha,
    })
    ElMessage.success(t('auth.registerSuccess'))
    router.push('/login')
  } catch {
    ElMessage.error(t('auth.errors.registerFailed'))
    captchaRef.value?.captchaImage && captchaRef.value?.captchaImage
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.register-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - var(--app-header-height) - 80px);
  padding: $spacing-lg;
}

.register-card {
  width: 100%;
  max-width: 420px;

  h2 { text-align: center; margin-bottom: $spacing-lg; }
}

.register-btn { width: 100%; }

.switch-link {
  text-align: center;
  margin-top: $spacing-md;
  font-size: 0.9rem;
  color: var(--el-text-color-secondary);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/RegisterView.vue && git commit -m "feat(auth): add register page with captcha validation"
```

---

## Task 12: 创建忘记密码页面

**Files:**
- Create: `src/views/ForgotPassword.vue`

- [ ] **Step 1: 创建忘记密码视图**

`src/views/ForgotPassword.vue`:
```vue
<template>
  <div class="forgot-view">
    <el-card class="forgot-card">
      <h2>{{ $t('auth.resetPassword') }}</h2>
      <p class="description">{{ $t('auth.sendResetLink') }}</p>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleSubmit">
        <el-form-item prop="email">
          <el-input v-model="form.email" :placeholder="$t('auth.email')" prefix-icon="Message" size="large" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" native-type="submit" class="submit-btn">
            {{ $t('auth.sendResetLink') }}
          </el-button>
        </el-form-item>
      </el-form>
      <p class="switch-link">
        <router-link to="/login">{{ $t('auth.goLogin') }}</router-link>
      </p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { forgotPassword } from '@/api/auth'

const { t } = useI18n()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({ email: '' })

const rules: FormRules = {
  email: [
    { required: true, message: () => t('auth.validation.emailRequired'), trigger: 'blur' },
    { type: 'email', message: () => t('auth.validation.emailInvalid'), trigger: 'blur' },
  ],
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await forgotPassword({ email: form.email })
    ElMessage.success(t('auth.resetEmailSent'))
  } catch {
    ElMessage.error(t('auth.errors.registerFailed'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.forgot-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - var(--app-header-height) - 80px);
  padding: $spacing-lg;
}

.forgot-card {
  width: 100%;
  max-width: 420px;
  text-align: center;

  h2 { margin-bottom: $spacing-sm; }
  .description { color: var(--el-text-color-secondary); margin-bottom: $spacing-lg; }
}

.submit-btn { width: 100%; }
.switch-link { margin-top: $spacing-md; }
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/ForgotPassword.vue && git commit -m "feat(auth): add forgot password page"
```

---

## Task 13: 更新 AppHeader 使用真实 authStore

**Files:**
- Modify: `src/components/layout/AppHeader.vue`

- [ ] **Step 1: 替换 AppHeader 中的占位 authStore**

在 `src/components/layout/AppHeader.vue` 的 `<script setup>` 中：

1. 添加导入：
```typescript
import { useAuthStore } from '@/stores/auth'
import { useAuth } from '@/composables/useAuth'
```

2. 替换占位行：
```typescript
// 删除: const authStore = ref({ isLoggedIn: false, user: null })
const authStore = useAuthStore()
const { logout } = useAuth()
```

3. 替换 `handleLogout` 函数：
```typescript
async function handleLogout() {
  await logout()
}
```

- [ ] **Step 2: 验证页面正常**

Run: `cd D:/AppCode/langchain/infohub-vue && npm run dev`

Expected: 首页 Header 正常显示，未登录时显示"登录"按钮，已登录时显示头像和下拉菜单

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/layout/AppHeader.vue && git commit -m "feat(auth): integrate real auth store into AppHeader"
```

---

## Task 14: 更新环境变量

**Files:**
- Modify: `.env`
- Modify: `.env.development`
- Modify: `env.d.ts`

- [ ] **Step 1: 在 .env 中追加 OAuth 配置**

在 `.env` 中追加：
```
VITE_GITHUB_CLIENT_ID=
VITE_GOOGLE_CLIENT_ID=
```

在 `.env.development` 中追加：
```
VITE_GITHUB_CLIENT_ID=your_github_client_id
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

- [ ] **Step 2: 在 env.d.ts 中追加类型**

在 `env.d.ts` 的 `ImportMetaEnv` interface 中追加：
```typescript
readonly VITE_GITHUB_CLIENT_ID: string
readonly VITE_GOOGLE_CLIENT_ID: string
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add .env .env.development env.d.ts && git commit -m "feat(auth): add OAuth environment variables and types"
```

---

## Task 15: 集成验证

**Files:** None (verification only)

- [ ] **Step 1: 运行全部测试**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npx vitest run
```

Expected: All tests passed (auth.test.ts + theme.test.ts)

- [ ] **Step 2: 运行构建检查**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npm run build
```

Expected: Build succeeds without errors

- [ ] **Step 3: 验证路由**

在浏览器中依次访问:
- `http://localhost:5173/` → 首页正常
- `http://localhost:5173/login` → 登录页正常
- `http://localhost:5173/register` → 注册页正常
- `http://localhost:5173/forgot-password` → 忘记密码页正常
- `http://localhost:5173/404` → 404 页面正常

---

## 自检

**1. Spec 覆盖:** 注册 ✓ | 登录 ✓ | OAuth(GitHub/Google) ✓ | 忘记密码 ✓ | JWT 拦截器 ✓ | Auth Store ✓ | 路由守卫 ✓

**2. 占位符扫描:** 无 TBD/TODO

**3. 类型一致性:** `LoginPayload`, `RegisterPayload`, `AuthResponse`, `User`, `UserRole` 统一在 types/auth.ts 定义，API、Store、Views 一致引用
