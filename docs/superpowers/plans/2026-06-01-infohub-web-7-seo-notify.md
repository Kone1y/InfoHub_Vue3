# Phase 7: SEO与通知系统 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现页面 SEO 元数据管理、动态 sitemap、RSS 订阅源和站内通知系统。

**Architecture:** useSeo composable 动态设置 document.title 和 meta 标签。Sitemap 和 RSS 通过 Vue 路由页面动态生成 XML。通知系统通过 Pinia store 管理未读计数和列表，Header 中 NotificationBell 组件显示未读数并弹出通知面板。

**Tech Stack:** Vue 3 · Pinia · Vue Router · @vueuse/core · Element Plus

---

## 文件结构

```
src/
├── api/
│   └── notification.ts
├── stores/
│   └── notification.ts
├── types/
│   └── notification.ts
├── views/
│   ├── SitemapView.vue
│   ├── FeedView.vue
│   └── user/
│       └── MessagesView.vue
├── components/
│   ├── common/
│   │   └── NotificationBell.vue
│   └── seo/
│       └── SeoHead.vue
├── composables/
│   └── useSeo.ts
├── utils/
│   └── seo.ts
├── router/
│   └── index.ts                    # 追加 sitemap/feed 路由
├── public/
│   └── robots.txt
├── i18n/locales/
│   ├── zh-CN.ts
│   └── en-US.ts
tests/unit/
    ├── composables/useSeo.test.ts
    └── stores/notification.test.ts
```

---

## Task 1: 扩展 i18n

**Files:**
- Modify: `src/i18n/locales/zh-CN.ts`
- Modify: `src/i18n/locales/en-US.ts`

- [ ] **Step 1: 在 zh-CN.ts 追加**

```typescript
  notification: {
    notifications: '通知',
    markAllRead: '全部已读',
    noNotifications: '暂无通知',
    viewAll: '查看全部',
    types: {
      comment: '评论回复',
      follow: '新粉丝',
      like: '文章点赞',
      system: '系统通知',
      approved: '文章审核通过',
    },
    messages: '消息通知',
    filterAll: '全部',
  },
```

- [ ] **Step 2: 在 en-US.ts 追加**

```typescript
  notification: {
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No notifications',
    viewAll: 'View all',
    types: { comment: 'Comment Reply', follow: 'New Follower', like: 'Article Like', system: 'System', approved: 'Article Approved' },
    messages: 'Messages',
    filterAll: 'All',
  },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/i18n/locales/ && git commit -m "feat(i18n): add notification translation keys"
```

---

## Task 2: 创建 useSeo composable (TDD)

**Files:**
- Create: `src/composables/useSeo.ts`
- Create: `src/utils/seo.ts`
- Create: `tests/unit/composables/useSeo.test.ts`

- [ ] **Step 1: 创建 seo 工具函数**

`src/utils/seo.ts`:
```typescript
export function setMetaTag(attr: string, key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function removeMetaTag(attr: string, key: string) {
  const el = document.querySelector(`meta[${attr}="${key}"]`)
  if (el) el.remove()
}
```

- [ ] **Step 2: 编写 useSeo 测试**

`tests/unit/composables/useSeo.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { useSeo } from '@/composables/useSeo'

describe('useSeo', () => {
  beforeEach(() => {
    document.title = ''
    document.querySelectorAll('meta[name^="og:"], meta[property^="og:"], meta[name="description"], meta[name="keywords"]').forEach((el) => el.remove())
  })

  it('sets document title', () => {
    const { setSeo } = useSeo()
    setSeo({ title: 'Test Page' })
    expect(document.title).toContain('Test Page')
  })

  it('sets description meta', () => {
    const { setSeo } = useSeo()
    setSeo({ description: 'Test description' })
    const meta = document.querySelector('meta[name="description"]') as HTMLMetaElement
    expect(meta?.getAttribute('content')).toBe('Test description')
  })

  it('sets keywords meta', () => {
    const { setSeo } = useSeo()
    setSeo({ keywords: 'vue,typescript' })
    const meta = document.querySelector('meta[name="keywords"]') as HTMLMetaElement
    expect(meta?.getAttribute('content')).toBe('vue,typescript')
  })

  it('sets Open Graph tags', () => {
    const { setSeo } = useSeo()
    setSeo({ title: 'Test', description: 'Desc', image: 'https://example.com/img.png', type: 'article' })
    const ogTitle = document.querySelector('meta[property="og:title"]') as HTMLMetaElement
    expect(ogTitle?.getAttribute('content')).toBe('Test')
    const ogImage = document.querySelector('meta[property="og:image"]') as HTMLMetaElement
    expect(ogImage?.getAttribute('content')).toBe('https://example.com/img.png')
  })

  it('uses default site name suffix', () => {
    const { setSeo } = useSeo()
    setSeo({ title: 'Test' })
    expect(document.title).toBe('Test - InfoHub')
  })
})
```

- [ ] **Step 3: 运行测试验证失败**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/composables/useSeo.test.ts`
Expected: FAIL

- [ ] **Step 4: 实现 useSeo**

`src/composables/useSeo.ts`:
```typescript
import { setMetaTag } from '@/utils/seo'

interface SeoOptions {
  title: string
  description?: string
  keywords?: string
  image?: string
  type?: string
  url?: string
}

export function useSeo() {
  function setSeo(options: SeoOptions) {
    const siteName = 'InfoHub'

    document.title = `${options.title} - ${siteName}`

    if (options.description) setMetaTag('name', 'description', options.description)
    if (options.keywords) setMetaTag('name', 'keywords', options.keywords)

    setMetaTag('property', 'og:title', options.title)
    setMetaTag('property', 'og:site_name', siteName)
    if (options.description) setMetaTag('property', 'og:description', options.description)
    if (options.image) setMetaTag('property', 'og:image', options.image)
    if (options.type) setMetaTag('property', 'og:type', options.type)
    if (options.url) setMetaTag('property', 'og:url', options.url)
  }

  return { setSeo }
}
```

- [ ] **Step 5: 运行测试验证通过**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/composables/useSeo.test.ts`
Expected: 5 tests passed

- [ ] **Step 6: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/composables/useSeo.ts src/utils/seo.ts tests/unit/composables/useSeo.test.ts && git commit -m "feat(seo): add useSeo composable with TDD tests"
```

---

## Task 3: 创建 Sitemap 和 RSS 页面

**Files:**
- Create: `src/views/SitemapView.vue`
- Create: `src/views/FeedView.vue`
- Create: `public/robots.txt`

- [ ] **Step 1: 创建 SitemapView**

`src/views/SitemapView.vue`:
```vue
<template>
  <div />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { getArticles } from '@/api/article'
import { getCategories } from '@/api/category'

onMounted(async () => {
  const baseUrl = window.location.origin
  const [articlesRes, categoriesRes] = await Promise.all([
    getArticles({ page: 1, pageSize: 100 }),
    getCategories(),
  ])

  const urls: string[] = [
    `${baseUrl}/`,
    `${baseUrl}/articles`,
    `${baseUrl}/categories`,
    `${baseUrl}/tags`,
  ]

  for (const c of categoriesRes.data.data) {
    urls.push(`${baseUrl}/category/${c.slug}`)
  }

  for (const a of articlesRes.data.data.list) {
    urls.push(`${baseUrl}/article/${a.id}`)
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`

  const blob = new Blob([xml], { type: 'application/xml' })
  const url = URL.createObjectURL(blob)
  window.location.href = url
})
</script>
```

- [ ] **Step 2: 创建 FeedView (RSS)**

`src/views/FeedView.vue`:
```vue
<template>
  <div />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { getArticles } from '@/api/article'
import dayjs from 'dayjs'

onMounted(async () => {
  const baseUrl = window.location.origin
  const res = await getArticles({ page: 1, pageSize: 20 })
  const articles = res.data.data.list

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>InfoHub</title>
  <link>${baseUrl}</link>
  <description>InfoHub 综合资讯平台 - 最新文章</description>
  <language>zh-CN</language>
  <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
${articles.map((a) => `  <item>
    <title><![CDATA[${a.title}]]></title>
    <link>${baseUrl}/article/${a.id}</link>
    <description><![CDATA[${a.excerpt}]]></description>
    <author>${a.authorName}</author>
    <pubDate>${dayjs(a.createdAt).format('ddd, DD MMM YYYY HH:mm:ss ZZ')}</pubDate>
    <guid isPermaLink="true">${baseUrl}/article/${a.id}</guid>
  </item>`).join('\n')}
</channel>
</rss>`

  const blob = new Blob([xml], { type: 'application/rss+xml' })
  const url = URL.createObjectURL(blob)
  window.location.href = url
})
</script>
```

- [ ] **Step 3: 创建 robots.txt**

`public/robots.txt`:
```
User-agent: *
Allow: /
Sitemap: /sitemap.xml
```

- [ ] **Step 4: 添加路由**

在 router 中追加:
```typescript
  { path: '/sitemap.xml', name: 'Sitemap', component: () => import('@/views/SitemapView.vue') },
  { path: '/feed.xml', name: 'Feed', component: () => import('@/views/FeedView.vue') },
```

在 `index.html` 的 `<head>` 中追加 RSS 自动发现:
```html
<link rel="alternate" type="application/rss+xml" title="InfoHub RSS Feed" href="/feed.xml" />
```

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/SitemapView.vue src/views/FeedView.vue public/robots.txt && git commit -m "feat(seo): add dynamic sitemap, RSS feed and robots.txt"
```

---

## Task 4: 创建通知类型和 API

**Files:**
- Create: `src/types/notification.ts`
- Create: `src/api/notification.ts`

- [ ] **Step 1: 创建通知类型**

`src/types/notification.ts`:
```typescript
export interface Notification {
  id: string
  type: 'comment' | 'follow' | 'like' | 'system' | 'approved'
  title: string
  content: string
  isRead: boolean
  actorId: string
  actorName: string
  actorAvatar: string
  targetId: string
  targetType: string
  createdAt: string
}
```

- [ ] **Step 2: 创建通知 API**

`src/api/notification.ts`:
```typescript
import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { Notification } from '@/types/notification'

export function getNotifications(params: { page?: number; pageSize?: number; type?: string }) {
  return request.get<ApiResponse<PaginatedData<Notification>>>('/notifications', { params })
}

export function getUnreadCount() {
  return request.get<ApiResponse<{ count: number }>>('/notifications/unread-count')
}

export function markAsRead(id: string) {
  return request.put<ApiResponse<null>>(`/notifications/${id}/read`)
}

export function markAllAsRead() {
  return request.put<ApiResponse<null>>('/notifications/read-all')
}
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/types/notification.ts src/api/notification.ts && git commit -m "feat(notification): add notification types and API"
```

---

## Task 5: 创建 Notification Store 和 Bell 组件

**Files:**
- Create: `src/stores/notification.ts`
- Create: `src/components/common/NotificationBell.vue`

- [ ] **Step 1: 创建 notification store**

`src/stores/notification.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Notification } from '@/types/notification'
import * as notifApi from '@/api/notification'

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref<Notification[]>([])
  const unreadCount = ref(0)

  async function fetchUnreadCount() {
    const res = await notifApi.getUnreadCount()
    unreadCount.value = res.data.data.count
  }

  async function fetchNotifications(page = 1, pageSize = 10) {
    const res = await notifApi.getNotifications({ page, pageSize })
    notifications.value = res.data.data.list
  }

  async function markRead(id: string) {
    await notifApi.markAsRead(id)
    const n = notifications.value.find((n) => n.id === id)
    if (n) n.isRead = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)
  }

  async function markAllRead() {
    await notifApi.markAllAsRead()
    notifications.value.forEach((n) => { n.isRead = true })
    unreadCount.value = 0
  }

  return { notifications, unreadCount, fetchUnreadCount, fetchNotifications, markRead, markAllRead }
})
```

- [ ] **Step 2: 创建 NotificationBell**

`src/components/common/NotificationBell.vue`:
```vue
<template>
  <el-popover placement="bottom-end" :width="360" trigger="click" @show="onShow">
    <template #reference>
      <el-badge :value="notifStore.unreadCount" :hidden="notifStore.unreadCount === 0" :max="99">
        <el-button :icon="Bell" circle />
      </el-badge>
    </template>
    <div class="notification-panel">
      <div class="panel-header">
        <strong>{{ $t('notification.notifications') }}</strong>
        <el-button v-if="notifStore.unreadCount > 0" text size="small" @click="handleMarkAll">{{ $t('notification.markAllRead') }}</el-button>
      </div>
      <el-empty v-if="notifStore.notifications.length === 0" :description="$t('notification.noNotifications')" :image-size="60" />
      <div v-else class="notif-list">
        <div v-for="n in notifStore.notifications" :key="n.id" class="notif-item" :class="{ unread: !n.isRead }" @click="handleClick(n)">
          <el-avatar :size="36" :src="n.actorAvatar">{{ n.actorName.charAt(0) }}</el-avatar>
          <div class="notif-body">
            <p class="notif-title">{{ n.title }}</p>
            <p class="notif-content">{{ n.content }}</p>
            <span class="notif-time">{{ formatRelativeTime(n.createdAt) }}</span>
          </div>
        </div>
      </div>
      <div class="panel-footer">
        <router-link to="/messages">{{ $t('notification.viewAll') }}</router-link>
      </div>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { Bell } from '@element-plus/icons-vue'
import { useNotificationStore } from '@/stores/notification'
import { formatRelativeTime } from '@/utils/format'
import type { Notification } from '@/types/notification'

const notifStore = useNotificationStore()

async function onShow() {
  await notifStore.fetchNotifications(1, 10)
}

async function handleMarkAll() {
  await notifStore.markAllRead()
}

async function handleClick(n: Notification) {
  if (!n.isRead) await notifStore.markRead(n.id)
  if (n.targetType === 'article') window.location.href = `/article/${n.targetId}`
  else if (n.targetType === 'user') window.location.href = `/profile/${n.targetId}`
}
</script>

<style scoped lang="scss">
.notification-panel { max-height: 480px; display: flex; flex-direction: column; }
.panel-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: $spacing-sm; border-bottom: 1px solid var(--el-border-color); }
.notif-list { overflow-y: auto; flex: 1; }
.notif-item { display: flex; gap: $spacing-sm; padding: $spacing-sm; cursor: pointer; border-radius: $border-radius; &:hover { background: var(--el-fill-color-light); } &.unread { background: var(--el-color-primary-light-9); } }
.notif-body { flex: 1; min-width: 0; .notif-title { font-weight: 500; font-size: 0.9rem; margin-bottom: 2px; } .notif-content { font-size: 0.8rem; color: var(--el-text-color-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .notif-time { font-size: 0.75rem; color: var(--el-text-color-placeholder); } }
.panel-footer { padding-top: $spacing-sm; border-top: 1px solid var(--el-border-color); text-align: center; a { font-size: 0.85rem; } }
</style>
```

- [ ] **Step 3: 在 AppHeader 中集成 NotificationBell**

在 `src/components/layout/AppHeader.vue` 的搜索框后追加:
```vue
        <NotificationBell v-if="authStore.isLoggedIn" />
```

导入:
```typescript
import NotificationBell from '@/components/common/NotificationBell.vue'
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/stores/notification.ts src/components/common/NotificationBell.vue && git commit -m "feat(notification): add notification store and bell component with dropdown"
```

---

## Task 6: 创建消息通知页面

**Files:**
- Create: `src/views/user/MessagesView.vue`

- [ ] **Step 1: 创建 MessagesView**

`src/views/user/MessagesView.vue`:
```vue
<template>
  <div class="messages-view">
    <div class="header">
      <h1>{{ $t('notification.messages') }}</h1>
      <el-button v-if="notifStore.unreadCount > 0" text @click="handleMarkAll">{{ $t('notification.markAllRead') }}</el-button>
    </div>
    <div class="filters">
      <el-radio-group v-model="typeFilter" size="small" @change="loadNotifications">
        <el-radio-button value="">{{ $t('notification.filterAll') }}</el-radio-button>
        <el-radio-button value="comment">{{ $t('notification.types.comment') }}</el-radio-button>
        <el-radio-button value="follow">{{ $t('notification.types.follow') }}</el-radio-button>
        <el-radio-button value="system">{{ $t('notification.types.system') }}</el-radio-button>
      </el-radio-group>
    </div>
    <el-skeleton v-if="loading" :count="5" animated />
    <el-empty v-else-if="notifStore.notifications.length === 0" :description="$t('notification.noNotifications')" />
    <template v-else>
      <div v-for="n in notifStore.notifications" :key="n.id" class="notif-item" :class="{ unread: !n.isRead }" @click="handleClick(n)">
        <el-avatar :size="40" :src="n.actorAvatar">{{ n.actorName.charAt(0) }}</el-avatar>
        <div class="notif-body">
          <p>{{ n.title }}</p>
          <p class="content">{{ n.content }}</p>
          <span class="time">{{ formatRelativeTime(n.createdAt) }}</span>
        </div>
        <el-tag v-if="!n.isRead" size="small" type="primary" round>New</el-tag>
      </div>
      <el-pagination v-model:current-page="page" :total="100" :page-size="10" layout="prev, pager, next" @current-change="loadNotifications" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notification'
import { formatRelativeTime } from '@/utils/format'
import type { Notification } from '@/types/notification'

const notifStore = useNotificationStore()
const loading = ref(true)
const page = ref(1)
const typeFilter = ref('')

async function loadNotifications() {
  loading.value = true
  try { await notifStore.fetchNotifications(page.value, 10) }
  finally { loading.value = false }
}

async function handleClick(n: Notification) {
  if (!n.isRead) await notifStore.markRead(n.id)
  if (n.targetType === 'article') window.location.href = `/article/${n.targetId}`
  else if (n.targetType === 'user') window.location.href = `/profile/${n.targetId}`
}

async function handleMarkAll() { await notifStore.markAllRead() }

onMounted(loadNotifications)
</script>

<style scoped lang="scss">
.messages-view { max-width: 800px; margin: 0 auto; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: $spacing-lg; h1 { margin: 0; } }
.filters { margin-bottom: $spacing-md; }
.notif-item { display: flex; align-items: flex-start; gap: $spacing-md; padding: $spacing-md; border-bottom: 1px solid var(--el-border-color-lighter); cursor: pointer; &.unread { background: var(--el-color-primary-light-9); } &:hover { background: var(--el-fill-color-light); } }
.notif-body { flex: 1; p { margin-bottom: 4px; } .content { color: var(--el-text-color-secondary); font-size: 0.9rem; } .time { font-size: 0.8rem; color: var(--el-text-color-placeholder); } }
</style>
```

- [ ] **Step 2: 添加消息路由**

在 user routes 中追加:
```typescript
  { path: '/messages', name: 'Messages', component: () => import('@/views/user/MessagesView.vue'), meta: { title: '消息通知', auth: true } },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/user/MessagesView.vue && git commit -m "feat(notification): add full messages page with type filters"
```

---

## 自检

**1. Spec 覆盖:** SEO Meta(useSeo) ✓ | Sitemap ✓ | RSS ✓ | 通知 Bell ✓ | 通知列表页 ✓ | 未读计数 ✓

**2. 占位符扫描:** 无 TBD/TODO

**3. 类型一致性:** Notification 在 types/notification.ts 统一定义
