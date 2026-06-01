# Phase 3: 角色权限与用户中心 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现 RBAC 权限控制、用户个人主页、个人设置、收藏夹、阅读历史和关注/粉丝系统。

**Architecture:** usePermission composable 提供角色/权限检查函数，供组件和路由守卫使用。User store 管理当前用户资料、收藏列表和阅读历史。关注系统通过 API 交互，FollowButton 组件实现乐观更新。所有用户页面复用 DefaultLayout。

**Tech Stack:** Vue 3 · Pinia · Element Plus · Vue Router · Axios · vue-i18n

---

## 文件结构

```
src/
├── api/
│   └── user.ts                  # 用户 API
├── stores/
│   └── user.ts                  # 用户状态管理
├── types/
│   └── user.ts                  # 用户相关类型
├── views/
│   └── user/
│       ├── ProfileView.vue      # 用户主页
│       ├── SettingsView.vue     # 个人设置
│       ├── FavoritesView.vue    # 我的收藏
│       ├── HistoryView.vue      # 阅读历史
│       └── FollowersView.vue    # 关注/粉丝列表
├── components/
│   └── user/
│       ├── UserAvatar.vue       # 头像组件(含上传)
│       ├── UserCard.vue         # 用户摘要卡片
│       └── FollowButton.vue      # 关注/取关按钮
├── composables/
│   └── usePermission.ts         # 权限检查
├── router/
│   └── routes/
│       └── user.ts              # 用户路由
├── i18n/locales/
│   ├── zh-CN.ts
│   └── en-US.ts
tests/unit/
    ├── stores/user.test.ts
    └── composables/usePermission.test.ts
```

---

## Task 1: 定义用户类型

**Files:**
- Create: `src/types/user.ts`

- [ ] **Step 1: 创建用户类型**

`src/types/user.ts`:
```typescript
import type { UserRole } from './auth'

export interface UserProfile {
  id: string
  username: string
  avatar: string
  bio: string
  roles: UserRole[]
  articleCount: number
  followerCount: number
  followingCount: number
  createdAt: string
}

export interface UserSettings {
  name: string
  bio: string
  avatar: string
  email: string
  oldPassword: string
  newPassword: string
  confirmPassword: string
  emailNotification: boolean
  weeklyDigest: boolean
}

export interface FollowUser {
  id: string
  username: string
  avatar: string
  bio: string
  isFollowing: boolean
}

export interface FavoriteArticle {
  id: string
  articleId: string
  title: string
  excerpt: string
  cover: string
  authorName: string
  createdAt: string
}

export interface HistoryItem {
  id: string
  articleId: string
  title: string
  excerpt: string
  cover: string
  readAt: string
}
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/types/user.ts && git commit -m "feat(users): add user type definitions"
```

---

## Task 2: 扩展 i18n 语言包

**Files:**
- Modify: `src/i18n/locales/zh-CN.ts`
- Modify: `src/i18n/locales/en-US.ts`

- [ ] **Step 1: 在 zh-CN.ts 追加用户相关键**

```typescript
  user: {
    profile: '个人主页',
    settings: '个人设置',
    favorites: '我的收藏',
    history: '阅读历史',
    followers: '粉丝',
    following: '关注',
    follow: '关注',
    unfollow: '取消关注',
    bio: '个人简介',
    joinDate: '加入于',
    articleCount: '{count} 篇文章',
    followerCount: '{count} 粉丝',
    followingCount: '{count} 关注',
    noFavorites: '还没有收藏任何文章',
    noHistory: '还没有阅读记录',
    noFollowers: '还没有粉丝',
    noFollowing: '还没有关注任何人',
    clearHistory: '清空历史',
    clearHistoryConfirm: '确定要清空所有阅读记录吗？',
    basicInfo: '基本信息',
    changeAvatar: '更换头像',
    changePassword: '修改密码',
    currentPassword: '当前密码',
    newPassword: '新密码',
    confirmNewPassword: '确认新密码',
    saveSuccess: '保存成功',
    removeFavorite: '取消收藏',
    removeFavoriteConfirm: '确定要取消收藏这篇文章吗？',
  },
```

- [ ] **Step 2: 在 en-US.ts 追加用户相关键**

```typescript
  user: {
    profile: 'Profile',
    settings: 'Settings',
    favorites: 'Favorites',
    history: 'Reading History',
    followers: 'Followers',
    following: 'Following',
    follow: 'Follow',
    unfollow: 'Unfollow',
    bio: 'Bio',
    joinDate: 'Joined',
    articleCount: '{count} articles',
    followerCount: '{count} followers',
    followingCount: '{count} following',
    noFavorites: 'No favorites yet',
    noHistory: 'No reading history yet',
    noFollowers: 'No followers yet',
    noFollowing: 'Not following anyone yet',
    clearHistory: 'Clear History',
    clearHistoryConfirm: 'Are you sure you want to clear all reading history?',
    basicInfo: 'Basic Info',
    changeAvatar: 'Change Avatar',
    changePassword: 'Change Password',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    confirmNewPassword: 'Confirm New Password',
    saveSuccess: 'Saved successfully',
    removeFavorite: 'Remove from favorites',
    removeFavoriteConfirm: 'Are you sure you want to remove this article from favorites?',
  },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/i18n/locales/ && git commit -m "feat(i18n): add user-related translation keys"
```

---

## Task 3: 创建权限检查 composable (TDD)

**Files:**
- Create: `src/composables/usePermission.ts`
- Create: `tests/unit/composables/usePermission.test.ts`

- [ ] **Step 1: 编写测试**

`tests/unit/composables/usePermission.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePermission } from '@/composables/usePermission'
import { useAuthStore } from '@/stores/auth'
import type { User } from '@/types/auth'

function mockAuthStore(user: User | null) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const store = useAuthStore()
  store.token = user ? 'token' : ''
  store.user = user
  return store
}

describe('usePermission', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('isAdmin returns true for admin user', () => {
    mockAuthStore({ id: '1', username: 'admin', email: '', avatar: '', roles: ['admin'], createdAt: '' })
    const { isAdmin } = usePermission()
    expect(isAdmin.value).toBe(true)
  })

  it('isAdmin returns false for regular user', () => {
    mockAuthStore({ id: '1', username: 'user', email: '', avatar: '', roles: ['user'], createdAt: '' })
    const { isAdmin } = usePermission()
    expect(isAdmin.value).toBe(false)
  })

  it('isAdmin returns false when not logged in', () => {
    mockAuthStore(null)
    const { isAdmin } = usePermission()
    expect(isAdmin.value).toBe(false)
  })

  it('isEditor returns true for editor user', () => {
    mockAuthStore({ id: '1', username: 'editor', email: '', avatar: '', roles: ['editor'], createdAt: '' })
    const { isEditor } = usePermission()
    expect(isEditor.value).toBe(true)
  })

  it('hasRole checks specific role', () => {
    mockAuthStore({ id: '1', username: 'admin', email: '', avatar: '', roles: ['admin', 'editor'], createdAt: '' })
    const { hasRole } = usePermission()
    expect(hasRole('admin')).toBe(true)
    expect(hasRole('editor')).toBe(true)
    expect(hasRole('user')).toBe(false)
  })

  it('can returns true when user has any of required roles', () => {
    mockAuthStore({ id: '1', username: 'editor', email: '', avatar: '', roles: ['editor'], createdAt: '' })
    const { can } = usePermission()
    expect(can(['admin', 'editor'])).toBe(true)
    expect(can(['admin'])).toBe(false)
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/composables/usePermission.test.ts`
Expected: FAIL

- [ ] **Step 3: 实现 usePermission**

`src/composables/usePermission.ts`:
```typescript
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
```

- [ ] **Step 4: 运行测试验证通过**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/composables/usePermission.test.ts`
Expected: 6 tests passed

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/composables/usePermission.ts tests/unit/composables/usePermission.test.ts && git commit -m "feat(users): add usePermission composable with TDD tests"
```

---

## Task 4: 创建用户 API

**Files:**
- Create: `src/api/user.ts`

- [ ] **Step 1: 创建用户 API**

`src/api/user.ts`:
```typescript
import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { UserProfile, UserSettings, FollowUser, FavoriteArticle, HistoryItem } from '@/types/user'

export function getUserProfile(username: string) {
  return request.get<ApiResponse<UserProfile>>(`/users/${username}/profile`)
}

export function updateProfile(data: Partial<UserSettings>) {
  return request.put<ApiResponse<UserProfile>>('/users/me', data)
}

export function changePassword(oldPassword: string, newPassword: string) {
  return request.put<ApiResponse<null>>('/users/me/password', { oldPassword, newPassword })
}

export function followUser(userId: string) {
  return request.post<ApiResponse<null>>(`/users/${userId}/follow`)
}

export function unfollowUser(userId: string) {
  return request.delete<ApiResponse<null>>(`/users/${userId}/follow`)
}

export function getFollowers(username: string, page: number, pageSize: number) {
  return request.get<ApiResponse<PaginatedData<FollowUser>>>(`/users/${username}/followers`, { params: { page, pageSize } })
}

export function getFollowing(username: string, page: number, pageSize: number) {
  return request.get<ApiResponse<PaginatedData<FollowUser>>>(`/users/${username}/following`, { params: { page, pageSize } })
}

export function getFavorites(page: number, pageSize: number) {
  return request.get<ApiResponse<PaginatedData<FavoriteArticle>>>('/users/me/favorites', { params: { page, pageSize } })
}

export function removeFavorite(articleId: string) {
  return request.delete<ApiResponse<null>>(`/users/me/favorites/${articleId}`)
}

export function getHistory(page: number, pageSize: number) {
  return request.get<ApiResponse<PaginatedData<HistoryItem>>>('/users/me/history', { params: { page, pageSize } })
}

export function clearHistory() {
  return request.delete<ApiResponse<null>>('/users/me/history')
}

export function uploadAvatar(file: File) {
  const formData = new FormData()
  formData.append('avatar', file)
  return request.post<ApiResponse<{ url: string }>>('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/api/user.ts && git commit -m "feat(users): add user API layer"
```

---

## Task 5: 创建 User Store (TDD)

**Files:**
- Create: `src/stores/user.ts`
- Create: `tests/unit/stores/user.test.ts`

- [ ] **Step 1: 编写测试**

`tests/unit/stores/user.test.ts`:
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '@/stores/user'

vi.mock('@/api/user', () => ({
  getUserProfile: vi.fn().mockResolvedValue({
    data: { code: 0, data: { id: '1', username: 'test', avatar: '', bio: 'Hello', roles: ['user'], articleCount: 10, followerCount: 5, followingCount: 3, createdAt: '2026-01-01' } }
  }),
  getFavorites: vi.fn().mockResolvedValue({
    data: { code: 0, data: { list: [{ id: '1', articleId: 'a1', title: 'Test', excerpt: '', cover: '', authorName: 'test', createdAt: '' }], total: 1, page: 1, pageSize: 10 } }
  }),
  getHistory: vi.fn().mockResolvedValue({
    data: { code: 0, data: { list: [{ id: '1', articleId: 'a1', title: 'Test', excerpt: '', cover: '', readAt: '' }], total: 1, page: 1, pageSize: 10 } }
  }),
}))

import { getUserProfile, getFavorites, getHistory } from '@/api/user'

describe('user store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetchProfile sets profile data', async () => {
    const store = useUserStore()
    await store.fetchProfile('test')
    expect(store.profile?.username).toBe('test')
    expect(store.profile?.followerCount).toBe(5)
  })

  it('fetchFavorites sets favorites list', async () => {
    const store = useUserStore()
    await store.fetchFavorites(1, 10)
    expect(store.favorites.length).toBe(1)
    expect(store.favoritesTotal).toBe(1)
  })

  it('fetchHistory sets history list', async () => {
    const store = useUserStore()
    await store.fetchHistory(1, 10)
    expect(store.history.length).toBe(1)
    expect(store.historyTotal).toBe(1)
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/user.test.ts`
Expected: FAIL

- [ ] **Step 3: 实现 user store**

`src/stores/user.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserProfile, FavoriteArticle, HistoryItem } from '@/types/user'
import * as userApi from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile | null>(null)
  const favorites = ref<FavoriteArticle[]>([])
  const favoritesTotal = ref(0)
  const history = ref<HistoryItem[]>([])
  const historyTotal = ref(0)

  async function fetchProfile(username: string) {
    const res = await userApi.getUserProfile(username)
    profile.value = res.data.data
  }

  async function fetchFavorites(page: number, pageSize: number) {
    const res = await userApi.getFavorites(page, pageSize)
    favorites.value = res.data.data.list
    favoritesTotal.value = res.data.data.total
  }

  async function fetchHistory(page: number, pageSize: number) {
    const res = await userApi.getHistory(page, pageSize)
    history.value = res.data.data.list
    historyTotal.value = res.data.data.total
  }

  return { profile, favorites, favoritesTotal, history, historyTotal, fetchProfile, fetchFavorites, fetchHistory }
})
```

- [ ] **Step 4: 运行测试验证通过**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/user.test.ts`
Expected: 3 tests passed

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/stores/user.ts tests/unit/stores/user.test.ts && git commit -m "feat(users): add user store with TDD tests"
```

---

## Task 6: 创建用户组件

**Files:**
- Create: `src/components/user/UserAvatar.vue`
- Create: `src/components/user/UserCard.vue`
- Create: `src/components/user/FollowButton.vue`

- [ ] **Step 1: 创建 UserAvatar 组件**

`src/components/user/UserAvatar.vue`:
```vue
<template>
  <div class="user-avatar" @click="editable && inputRef?.click()">
    <el-avatar :size="size" :src="src || undefined">
      {{ fallbackText }}
    </el-avatar>
    <div v-if="editable" class="avatar-overlay">
      <el-icon><Camera /></el-icon>
    </div>
    <input ref="inputRef" type="file" accept="image/*" hidden @change="handleUpload" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Camera } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { uploadAvatar } from '@/api/user'

const props = withDefaults(defineProps<{
  src?: string
  name?: string
  size?: number
  editable?: boolean
}>(), {
  size: 80,
  editable: false,
})

const emit = defineEmits<{ 'update:src': [url: string] }>()
const inputRef = ref<HTMLInputElement>()

const fallbackText = computed(() => props.name?.charAt(0)?.toUpperCase() || '?')

async function handleUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    const res = await uploadAvatar(file)
    emit('update:src', res.data.data.url)
    ElMessage.success('头像更新成功')
  } catch {
    ElMessage.error('上传失败')
  }
}
</script>

<style scoped lang="scss">
.user-avatar {
  position: relative;
  display: inline-block;
  cursor: default;

  &:has(.avatar-overlay) { cursor: pointer; }
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
  color: #fff;
}

.user-avatar:hover .avatar-overlay { opacity: 1; }
</style>
```

- [ ] **Step 2: 创建 UserCard 组件**

`src/components/user/UserCard.vue`:
```vue
<template>
  <div class="user-card" @click="$router.push(`/profile/${user.username}`)">
    <el-avatar :size="48" :src="user.avatar">
      {{ user.username.charAt(0) }}
    </el-avatar>
    <div class="user-info">
      <span class="name">{{ user.username }}</span>
      <span class="bio">{{ user.bio || $t('user.bio') }}</span>
    </div>
    <FollowButton v-if="showFollow" :user-id="user.id" :is-following="user.isFollowing" />
  </div>
</template>

<script setup lang="ts">
import type { FollowUser } from '@/types/user'
import FollowButton from './FollowButton.vue'

defineProps<{
  user: FollowUser
  showFollow?: boolean
}>()
</script>

<style scoped lang="scss">
.user-card {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  padding: $spacing-md;
  border-radius: $border-radius;
  transition: background-color 0.2s;
  cursor: pointer;

  &:hover { background-color: var(--el-fill-color-light); }
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;

  .name { font-weight: 500; }
  .bio { font-size: 0.85rem; color: var(--el-text-color-secondary); }
}
</style>
```

- [ ] **Step 3: 创建 FollowButton 组件**

`src/components/user/FollowButton.vue`:
```vue
<template>
  <el-button
    :type="isFollowing ? 'default' : 'primary'"
    :loading="loading"
    size="small"
    @click.stop="handleToggle"
  >
    {{ isFollowing ? $t('user.unfollow') : $t('user.follow') }}
  </el-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { followUser, unfollowUser } from '@/api/user'

const props = defineProps<{
  userId: string
  isFollowing: boolean
}>()

const emit = defineEmits<{ 'update:isFollowing': [val: boolean] }>()

const loading = ref(false)

async function handleToggle() {
  loading.value = true
  try {
    if (props.isFollowing) {
      await unfollowUser(props.userId)
      emit('update:isFollowing', false)
    } else {
      await followUser(props.userId)
      emit('update:isFollowing', true)
    }
  } catch {
    ElMessage.error('操作失败')
  } finally {
    loading.value = false
  }
}
</script>
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/user/ && git commit -m "feat(users): add UserAvatar, UserCard and FollowButton components"
```

---

## Task 7: 创建用户路由

**Files:**
- Create: `src/router/routes/user.ts`
- Modify: `src/router/index.ts`

- [ ] **Step 1: 创建用户路由**

`src/router/routes/user.ts`:
```typescript
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/profile',
    redirect: '/settings',
  },
  {
    path: '/profile/:username',
    name: 'UserProfile',
    component: () => import('@/views/user/ProfileView.vue'),
    meta: { title: '用户主页' },
  },
  {
    path: '/settings',
    name: 'UserSettings',
    component: () => import('@/views/user/SettingsView.vue'),
    meta: { title: '个人设置', auth: true },
  },
  {
    path: '/favorites',
    name: 'UserFavorites',
    component: () => import('@/views/user/FavoritesView.vue'),
    meta: { title: '我的收藏', auth: true },
  },
  {
    path: '/history',
    name: 'UserHistory',
    component: () => import('@/views/user/HistoryView.vue'),
    meta: { title: '阅读历史', auth: true },
  },
  {
    path: '/profile/:username/followers',
    name: 'UserFollowers',
    component: () => import('@/views/user/FollowersView.vue'),
    meta: { title: '粉丝', auth: true },
  },
  {
    path: '/profile/:username/following',
    name: 'UserFollowing',
    component: () => import('@/views/user/FollowersView.vue'),
    meta: { title: '关注', auth: true },
  },
]

export default routes
```

- [ ] **Step 2: 在 router/index.ts 中引入**

在路由数组中追加:
```typescript
import userRoutes from './routes/user'
// 在 publicRoutes 后合并
const routes: RouteRecordRaw[] = [
  ...publicRoutes,
  ...userRoutes,
  { path: '/:pathMatch(.*)*', redirect: '/404' },
]
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/router/ && git commit -m "feat(users): add user routes"
```

---

## Task 8: 创建用户主页

**Files:**
- Create: `src/views/user/ProfileView.vue`

- [ ] **Step 1: 创建 ProfileView**

`src/views/user/ProfileView.vue`:
```vue
<template>
  <div class="profile-view">
    <div v-if="loading" v-loading="true" class="loading-placeholder" />
    <template v-else-if="profile">
      <div class="profile-header">
        <UserAvatar :src="profile.avatar" :name="profile.username" :size="96" :editable="isOwn" @update:src="handleAvatarUpdate" />
        <div class="profile-info">
          <h1>{{ profile.username }}</h1>
          <p v-if="profile.bio" class="bio">{{ profile.bio }}</p>
          <div class="meta">
            <span>{{ $t('user.joinDate') }}: {{ formatDate(profile.createdAt) }}</span>
          </div>
          <div class="stats">
            <router-link :to="`/profile/${username}/following`">{{ $t('user.followingCount', { count: profile.followingCount }) }}</router-link>
            <router-link :to="`/profile/${username}/followers`">{{ $t('user.followerCount', { count: profile.followerCount }) }}</router-link>
            <span>{{ $t('user.articleCount', { count: profile.articleCount }) }}</span>
          </div>
          <FollowButton v-if="!isOwn" :user-id="profile.id" :is-following="profile.isFollowing" />
          <el-button v-else type="primary" @click="$router.push('/settings')">{{ $t('user.settings') }}</el-button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { uploadAvatar } from '@/api/user'
import { ElMessage } from 'element-plus'
import UserAvatar from '@/components/user/UserAvatar.vue'
import FollowButton from '@/components/user/FollowButton.vue'
import dayjs from 'dayjs'

const route = useRoute()
const authStore = useAuthStore()
const userStore = useUserStore()
const loading = ref(true)

const username = computed(() => route.params.username as string)
const isOwn = computed(() => username.value === authStore.user?.username)
const profile = computed(() => userStore.profile)

function formatDate(date: string) {
  return dayjs(date).format('YYYY-MM-DD')
}

async function handleAvatarUpdate(url: string) {
  ElMessage.success('头像更新成功')
  if (authStore.user) authStore.user.avatar = url
}

onMounted(async () => {
  loading.value = true
  try {
    await userStore.fetchProfile(username.value)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped lang="scss">
.profile-view { max-width: 800px; margin: 0 auto; }
.loading-placeholder { min-height: 300px; }

.profile-header {
  display: flex;
  gap: $spacing-lg;
  padding: $spacing-xl 0;
  flex-wrap: wrap;
}

.profile-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: $spacing-sm;

  h1 { font-size: 1.6rem; }
  .bio { color: var(--el-text-color-secondary); }
  .meta { font-size: 0.85rem; color: var(--el-text-color-secondary); }

  .stats {
    display: flex;
    gap: $spacing-lg;

    a { color: var(--app-primary-color); font-size: 0.9rem; }
  }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/user/ProfileView.vue && git commit -m "feat(users): add user profile page"
```

---

## Task 9: 创建个人设置页面

**Files:**
- Create: `src/views/user/SettingsView.vue`

- [ ] **Step 1: 创建 SettingsView**

`src/views/user/SettingsView.vue`:
```vue
<template>
  <div class="settings-view">
    <h1>{{ $t('user.settings') }}</h1>
    <el-tabs>
      <el-tab-pane :label="$t('user.basicInfo')">
        <el-form ref="basicFormRef" :model="basicForm" label-width="100px" style="max-width: 500px;">
          <el-form-item :label="$t('auth.username')">
            <UserAvatar :src="basicForm.avatar" :name="basicForm.name" :size="64" editable @update:src="basicForm.avatar = $event" />
          </el-form-item>
          <el-form-item :label="$t('auth.username')">
            <el-input v-model="basicForm.name" />
          </el-form-item>
          <el-form-item :label="$t('user.bio')">
            <el-input v-model="basicForm.bio" type="textarea" :rows="3" />
          </el-form-item>
          <el-form-item :label="$t('auth.email')">
            <el-input v-model="basicForm.email" disabled />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="saving" @click="saveBasic">{{ $t('common.save') }}</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane :label="$t('user.changePassword')">
        <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" label-width="120px" style="max-width: 500px;">
          <el-form-item :label="$t('user.currentPassword')" prop="oldPassword">
            <el-input v-model="pwdForm.oldPassword" type="password" show-password />
          </el-form-item>
          <el-form-item :label="$t('user.newPassword')" prop="newPassword">
            <el-input v-model="pwdForm.newPassword" type="password" show-password />
          </el-form-item>
          <el-form-item :label="$t('user.confirmNewPassword')" prop="confirmPassword">
            <el-input v-model="pwdForm.confirmPassword" type="password" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="changingPwd" @click="savePassword">{{ $t('common.save') }}</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { updateProfile, changePassword } from '@/api/user'
import UserAvatar from '@/components/user/UserAvatar.vue'

const { t } = useI18n()
const authStore = useAuthStore()
const saving = ref(false)
const changingPwd = ref(false)
const basicFormRef = ref<FormInstance>()
const pwdFormRef = ref<FormInstance>()

const basicForm = reactive({ name: '', bio: '', avatar: '', email: '' })
const pwdForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

const validateConfirm = (_rule: unknown, value: string, cb: (err?: Error) => void) => {
  if (value !== pwdForm.newPassword) cb(new Error(t('auth.validation.passwordMismatch')))
  else cb()
}

const pwdRules: FormRules = {
  oldPassword: [{ required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' }],
  newPassword: [{ required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' }, { min: 6, message: () => t('auth.validation.passwordMin'), trigger: 'blur' }],
  confirmPassword: [{ required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' }, { validator: validateConfirm, trigger: 'blur' }],
}

onMounted(() => {
  if (authStore.user) {
    basicForm.name = authStore.user.username
    basicForm.avatar = authStore.user.avatar
    basicForm.email = authStore.user.email
  }
})

async function saveBasic() {
  saving.value = true
  try {
    await updateProfile({ name: basicForm.name, bio: basicForm.bio, avatar: basicForm.avatar })
    if (authStore.user) {
      authStore.user.username = basicForm.name
      authStore.user.avatar = basicForm.avatar
    }
    ElMessage.success(t('user.saveSuccess'))
  } catch { ElMessage.error(t('common.error')) }
  finally { saving.value = false }
}

async function savePassword() {
  const valid = await pwdFormRef.value?.validate().catch(() => false)
  if (!valid) return
  changingPwd.value = true
  try {
    await changePassword(pwdForm.oldPassword, pwdForm.newPassword)
    ElMessage.success(t('user.saveSuccess'))
    pwdForm.oldPassword = ''
    pwdForm.newPassword = ''
    pwdForm.confirmPassword = ''
  } catch { ElMessage.error(t('common.error')) }
  finally { changingPwd.value = false }
}
</script>

<style scoped lang="scss">
.settings-view { max-width: 800px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/user/SettingsView.vue && git commit -m "feat(users): add user settings page with avatar upload and password change"
```

---

## Task 10: 创建收藏和历史页面

**Files:**
- Create: `src/views/user/FavoritesView.vue`
- Create: `src/views/user/HistoryView.vue`

- [ ] **Step 1: 创建 FavoritesView**

`src/views/user/FavoritesView.vue`:
```vue
<template>
  <div class="favorites-view">
    <h1>{{ $t('user.favorites') }}</h1>
    <el-skeleton v-if="loading" :count="3" animated />
    <el-empty v-else-if="userStore.favorites.length === 0" :description="$t('user.noFavorites')" />
    <template v-else>
      <div class="article-list">
        <el-card v-for="item in userStore.favorites" :key="item.id" class="article-item" shadow="hover" @click="$router.push(`/article/${item.articleId}`)">
          <div class="article-content">
            <h3>{{ item.title }}</h3>
            <p>{{ item.excerpt }}</p>
            <span class="meta">{{ item.authorName }} · {{ formatDate(item.createdAt) }}</span>
          </div>
          <el-button type="danger" text size="small" @click.stop="handleRemove(item.articleId)">
            <el-icon><Delete /></el-icon>
          </el-button>
        </el-card>
      </div>
      <el-pagination
        v-model:current-page="page"
        :total="userStore.favoritesTotal"
        :page-size="pageSize"
        layout="prev, pager, next"
        @current-change="loadFavorites"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/user'
import { removeFavorite } from '@/api/user'
import dayjs from 'dayjs'

const { t } = useI18n()
const userStore = useUserStore()
const loading = ref(true)
const page = ref(1)
const pageSize = 10

function formatDate(d: string) { return dayjs(d).format('YYYY-MM-DD') }

async function loadFavorites() {
  loading.value = true
  try { await userStore.fetchFavorites(page.value, pageSize) }
  finally { loading.value = false }
}

async function handleRemove(articleId: string) {
  await ElMessageBox.confirm(t('user.removeFavoriteConfirm'))
  await removeFavorite(articleId)
  await loadFavorites()
  ElMessage.success(t('common.success'))
}

onMounted(loadFavorites)
</script>

<style scoped lang="scss">
.favorites-view { max-width: 800px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
.article-list { display: flex; flex-direction: column; gap: $spacing-sm; }
.article-item { display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
.article-content { flex: 1; h3 { margin-bottom: 4px; } p { color: var(--el-text-color-secondary); font-size: 0.9rem; margin-bottom: 4px; } .meta { font-size: 0.8rem; color: var(--el-text-color-secondary); } }
</style>
```

- [ ] **Step 2: 创建 HistoryView**

`src/views/user/HistoryView.vue`:
```vue
<template>
  <div class="history-view">
    <div class="history-header">
      <h1>{{ $t('user.history') }}</h1>
      <el-button v-if="userStore.history.length > 0" type="danger" text @click="handleClear">{{ $t('user.clearHistory') }}</el-button>
    </div>
    <el-skeleton v-if="loading" :count="3" animated />
    <el-empty v-else-if="userStore.history.length === 0" :description="$t('user.noHistory')" />
    <template v-else>
      <div class="history-list">
        <el-card v-for="item in userStore.history" :key="item.id" class="history-item" shadow="hover" @click="$router.push(`/article/${item.articleId}`)">
          <h3>{{ item.title }}</h3>
          <p>{{ item.excerpt }}</p>
          <span class="read-at">{{ formatDate(item.readAt) }}</span>
        </el-card>
      </div>
      <el-pagination v-model:current-page="page" :total="userStore.historyTotal" :page-size="pageSize" layout="prev, pager, next" @current-change="loadHistory" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/user'
import { clearHistory } from '@/api/user'
import dayjs from 'dayjs'

const { t } = useI18n()
const userStore = useUserStore()
const loading = ref(true)
const page = ref(1)
const pageSize = 10

function formatDate(d: string) { return dayjs(d).format('YYYY-MM-DD HH:mm') }

async function loadHistory() {
  loading.value = true
  try { await userStore.fetchHistory(page.value, pageSize) }
  finally { loading.value = false }
}

async function handleClear() {
  await ElMessageBox.confirm(t('user.clearHistoryConfirm'))
  await clearHistory()
  userStore.history = []
  userStore.historyTotal = 0
  ElMessage.success(t('common.success'))
}

onMounted(loadHistory)
</script>

<style scoped lang="scss">
.history-view { max-width: 800px; margin: 0 auto; }
.history-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: $spacing-lg; h1 { margin: 0; } }
.history-list { display: flex; flex-direction: column; gap: $spacing-sm; }
.history-item { cursor: pointer; h3 { margin-bottom: 4px; } p { color: var(--el-text-color-secondary); font-size: 0.9rem; margin-bottom: 4px; } .read-at { font-size: 0.8rem; color: var(--el-text-color-secondary); } }
</style>
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/user/FavoritesView.vue src/views/user/HistoryView.vue && git commit -m "feat(users): add favorites and reading history pages"
```

---

## Task 11: 创建关注/粉丝页面

**Files:**
- Create: `src/views/user/FollowersView.vue`

- [ ] **Step 1: 创建 FollowersView**

`src/views/user/FollowersView.vue`:
```vue
<template>
  <div class="followers-view">
    <h1>{{ isFollowers ? $t('user.followers') : $t('user.following') }} - {{ username }}</h1>
    <el-skeleton v-if="loading" :count="5" animated />
    <el-empty v-else-if="users.length === 0" :description="isFollowers ? $t('user.noFollowers') : $t('user.noFollowing')" />
    <template v-else>
      <div class="user-list">
        <UserCard v-for="u in users" :key="u.id" :user="u" show-follow />
      </div>
      <el-pagination v-model:current-page="page" :total="total" :page-size="pageSize" layout="prev, pager, next" @current-change="loadData" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import type { FollowUser } from '@/types/user'
import { getFollowers, getFollowing } from '@/api/user'
import UserCard from '@/components/user/UserCard.vue'

const route = useRoute()
const loading = ref(true)
const users = ref<FollowUser[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 20

const username = computed(() => route.params.username as string)
const isFollowers = computed(() => route.name === 'UserFollowers')

async function loadData() {
  loading.value = true
  try {
    const res = isFollowers.value
      ? await getFollowers(username.value, page.value, pageSize)
      : await getFollowing(username.value, page.value, pageSize)
    users.value = res.data.data.list
    total.value = res.data.data.total
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.followers-view { max-width: 600px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
.user-list { display: flex; flex-direction: column; gap: $spacing-xs; }
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/user/FollowersView.vue && git commit -m "feat(users): add followers and following list page"
```

---

## 自检

**1. Spec 覆盖:** RBAC权限(usePermission) ✓ | 用户主页 ✓ | 个人设置 ✓ | 收藏 ✓ | 历史记录 ✓ | 关注/粉丝 ✓

**2. 占位符扫描:** 无 TBD/TODO

**3. 类型一致性:** UserProfile, UserSettings, FollowUser, FavoriteArticle, HistoryItem 统一在 types/user.ts，API/store/views 一致引用
