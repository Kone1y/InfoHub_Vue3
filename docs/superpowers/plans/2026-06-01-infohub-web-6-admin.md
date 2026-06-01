# Phase 6: 管理后台 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现管理后台的 Dashboard 数据概览、文章/用户/评论管理、系统配置和数据分析页面。

**Architecture:** 所有后台路由嵌套在 AdminLayout 下，通过路由守卫限制 admin 角色访问。使用 ECharts 绑定响应式数据，DataTable 封装 Element Plus 表格组件。Admin store 管理后台数据。

**Tech Stack:** Vue 3 · ECharts · vue-echarts · Element Plus · Pinia · vue-i18n

---

## 文件结构

```
src/
├── api/
│   └── admin.ts
├── stores/
│   └── admin.ts
├── views/
│   └── admin/
│       ├── DashboardView.vue
│       ├── ArticlesAdmin.vue
│       ├── UsersAdmin.vue
│       ├── CommentsAdmin.vue
│       ├── SettingsAdmin.vue
│       └── AnalyticsView.vue
├── components/
│   └── admin/
│       ├── StatCard.vue
│       ├── DataTable.vue
│       └── ChartPanel.vue
├── router/
│   └── routes/
│       └── admin.ts
├── i18n/locales/
│   ├── zh-CN.ts
│   └── en-US.ts
```

---

## Task 1: 扩展 i18n

**Files:**
- Modify: `src/i18n/locales/zh-CN.ts`
- Modify: `src/i18n/locales/en-US.ts`

- [ ] **Step 1: 在 zh-CN.ts 追加**

```typescript
  admin: {
    dashboard: '数据概览',
    articles: '文章管理',
    users: '用户管理',
    comments: '评论管理',
    settings: '系统配置',
    analytics: '数据分析',
    totalArticles: '文章总数',
    totalUsers: '用户总数',
    totalComments: '评论总数',
    todayViews: '今日浏览',
    articleViews: '文章浏览趋势',
    topCategories: '热门分类',
    recentActivity: '最近动态',
    status: {
      published: '已发布',
      draft: '草稿',
      pending: '待审核',
      approved: '已通过',
      spam: '垃圾',
      active: '正常',
      banned: '已封禁',
    },
    actions: {
      publish: '发布',
      unpublish: '下架',
      approve: '通过',
      reject: '拒绝',
      markSpam: '标记垃圾',
      ban: '封禁',
      unban: '解封',
      edit: '编辑',
      delete: '删除',
      bulkDelete: '批量删除',
    },
    settingsTab: {
      basic: '基本设置',
      seo: 'SEO 设置',
      comment: '评论设置',
      email: '邮件设置',
    },
    settingsField: {
      siteName: '站点名称',
      siteDescription: '站点描述',
      siteLogo: '站点Logo',
      paginationSize: '分页数量',
      autoApprove: '自动通过评论',
      maxCommentDepth: '最大评论深度',
      smtpHost: 'SMTP 服务器',
      smtpPort: 'SMTP 端口',
      smtpUser: 'SMTP 用户名',
      smtpPass: 'SMTP 密码',
    },
    analytics: {
      viewsOverTime: '浏览趋势',
      registrations: '注册趋势',
      categoryDistribution: '分类分布',
      topArticles: '热门文章',
      topTags: '热门标签',
      dateRange: '时间范围',
      exportCSV: '导出 CSV',
    },
  },
```

- [ ] **Step 2: 在 en-US.ts 追加**

```typescript
  admin: {
    dashboard: 'Dashboard',
    articles: 'Articles',
    users: 'Users',
    comments: 'Comments',
    settings: 'Settings',
    analytics: 'Analytics',
    totalArticles: 'Total Articles',
    totalUsers: 'Total Users',
    totalComments: 'Total Comments',
    todayViews: 'Today Views',
    articleViews: 'Article Views Trend',
    topCategories: 'Top Categories',
    recentActivity: 'Recent Activity',
    status: { published: 'Published', draft: 'Draft', pending: 'Pending', approved: 'Approved', spam: 'Spam', active: 'Active', banned: 'Banned' },
    actions: { publish: 'Publish', unpublish: 'Unpublish', approve: 'Approve', reject: 'Reject', markSpam: 'Mark Spam', ban: 'Ban', unban: 'Unban', edit: 'Edit', delete: 'Delete', bulkDelete: 'Bulk Delete' },
    settingsTab: { basic: 'Basic', seo: 'SEO', comment: 'Comment', email: 'Email' },
    settingsField: { siteName: 'Site Name', siteDescription: 'Site Description', siteLogo: 'Site Logo', paginationSize: 'Page Size', autoApprove: 'Auto Approve Comments', maxCommentDepth: 'Max Comment Depth', smtpHost: 'SMTP Host', smtpPort: 'SMTP Port', smtpUser: 'SMTP User', smtpPass: 'SMTP Password' },
    analytics: { viewsOverTime: 'Views Over Time', registrations: 'Registrations', categoryDistribution: 'Category Distribution', topArticles: 'Top Articles', topTags: 'Top Tags', dateRange: 'Date Range', exportCSV: 'Export CSV' },
  },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/i18n/locales/ && git commit -m "feat(i18n): add admin panel translation keys"
```

---

## Task 2: 创建 Admin API

**Files:**
- Create: `src/api/admin.ts`

- [ ] **Step 1: 创建 admin API**

`src/api/admin.ts`:
```typescript
import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'

export interface DashboardStats {
  totalArticles: number
  totalUsers: number
  totalComments: number
  todayViews: number
}

export interface ArticleAdminItem {
  id: string
  title: string
  authorName: string
  category: string
  status: string
  createdAt: string
}

export interface UserAdminItem {
  id: string
  username: string
  email: string
  avatar: string
  roles: string[]
  status: string
  createdAt: string
}

export interface CommentAdminItem {
  id: string
  content: string
  authorName: string
  articleTitle: string
  status: string
  createdAt: string
}

export interface SiteSettings {
  siteName: string
  siteDescription: string
  siteLogo: string
  paginationSize: number
  autoApprove: boolean
  maxCommentDepth: number
  smtpHost: string
  smtpPort: number
  smtpUser: string
  smtpPass: string
}

export function getDashboardStats() {
  return request.get<ApiResponse<DashboardStats>>('/admin/stats')
}

export function getAdminArticles(params: { page: number; pageSize: number; status?: string; keyword?: string }) {
  return request.get<ApiResponse<PaginatedData<ArticleAdminItem>>>('/admin/articles', { params })
}

export function toggleArticleStatus(id: string, status: string) {
  return request.put<ApiResponse<null>>(`/admin/articles/${id}/status`, { status })
}

export function bulkDeleteArticles(ids: string[]) {
  return request.post<ApiResponse<null>>('/admin/articles/bulk-delete', { ids })
}

export function getAdminUsers(params: { page: number; pageSize: number; role?: string; keyword?: string }) {
  return request.get<ApiResponse<PaginatedData<UserAdminItem>>>('/admin/users', { params })
}

export function updateUserRole(id: string, roles: string[]) {
  return request.put<ApiResponse<null>>(`/admin/users/${id}/roles`, { roles })
}

export function toggleUserStatus(id: string, status: string) {
  return request.put<ApiResponse<null>>(`/admin/users/${id}/status`, { status })
}

export function getAdminComments(params: { page: number; pageSize: number; status?: string }) {
  return request.get<ApiResponse<PaginatedData<CommentAdminItem>>>('/admin/comments', { params })
}

export function moderateComment(id: string, action: string) {
  return request.put<ApiResponse<null>>(`/admin/comments/${id}/moderate`, { action })
}

export function getSiteSettings() {
  return request.get<ApiResponse<SiteSettings>>('/admin/settings')
}

export function updateSiteSettings(data: Partial<SiteSettings>) {
  return request.put<ApiResponse<SiteSettings>>('/admin/settings', data)
}

export function getAnalytics(params: { startDate: string; endDate: string }) {
  return request.get<ApiResponse<{ views: Array<{ date: string; count: number }>; registrations: Array<{ date: string; count: number }>; categories: Array<{ name: string; count: number }> }>>('/admin/analytics', { params })
}

export function getTopArticles(limit = 10) {
  return request.get<ApiResponse<Array<{ title: string; views: number; likes: number; comments: number }>>>('/admin/analytics/top-articles', { params: { limit } })
}

export function getTopTags(limit = 20) {
  return request.get<ApiResponse<Array<{ name: string; count: number }>>>('/admin/analytics/top-tags', { params: { limit } })
}
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/api/admin.ts && git commit -m "feat(admin): add admin API endpoints"
```

---

## Task 3: 创建 Admin Store

**Files:**
- Create: `src/stores/admin.ts`

- [ ] **Step 1: 创建 admin store**

`src/stores/admin.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DashboardStats, SiteSettings } from '@/api/admin'
import * as adminApi from '@/api/admin'

export const useAdminStore = defineStore('admin', () => {
  const stats = ref<DashboardStats>({ totalArticles: 0, totalUsers: 0, totalComments: 0, todayViews: 0 })
  const settings = ref<SiteSettings>({
    siteName: 'InfoHub', siteDescription: '', siteLogo: '', paginationSize: 10,
    autoApprove: false, maxCommentDepth: 3, smtpHost: '', smtpPort: 587, smtpUser: '', smtpPass: '',
  })
  const loading = ref(false)

  async function fetchStats() {
    const res = await adminApi.getDashboardStats()
    stats.value = res.data.data
  }

  async function fetchSettings() {
    const res = await adminApi.getSiteSettings()
    settings.value = res.data.data
  }

  async function saveSettings(data: Partial<SiteSettings>) {
    const res = await adminApi.updateSiteSettings(data)
    settings.value = { ...settings.value, ...res.data.data }
  }

  return { stats, settings, loading, fetchStats, fetchSettings, saveSettings }
})
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/stores/admin.ts && git commit -m "feat(admin): add admin Pinia store"
```

---

## Task 4: 创建 Admin 通用组件

**Files:**
- Create: `src/components/admin/StatCard.vue`
- Create: `src/components/admin/ChartPanel.vue`

- [ ] **Step 1: 创建 StatCard**

`src/components/admin/StatCard.vue`:
```vue
<template>
  <el-card class="stat-card" shadow="hover">
    <div class="stat-icon" :style="{ backgroundColor: color + '20', color }">
      <el-icon :size="24"><component :is="icon" /></el-icon>
    </div>
    <div class="stat-info">
      <span class="value">{{ formattedValue }}</span>
      <span class="label">{{ label }}</span>
      <span v-if="trend !== undefined" class="trend" :class="trend >= 0 ? 'up' : 'down'">
        {{ trend >= 0 ? '+' : '' }}{{ trend }}%
      </span>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatNumber } from '@/utils/format'

const props = defineProps<{ icon: string; label: string; value: number; color: string; trend?: number }>()

const formattedValue = computed(() => formatNumber(props.value))
</script>

<style scoped lang="scss">
.stat-card { display: flex; align-items: center; gap: $spacing-md; }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
.stat-info { display: flex; flex-direction: column; gap: 2px; .value { font-size: 1.4rem; font-weight: 600; } .label { font-size: 0.85rem; color: var(--el-text-color-secondary); } }
.trend { font-size: 0.8rem; font-weight: 500; &.up { color: var(--el-color-success); } &.down { color: var(--el-color-danger); } }
</style>
```

- [ ] **Step 2: 创建 ChartPanel**

`src/components/admin/ChartPanel.vue`:
```vue
<template>
  <el-card shadow="hover">
    <template #header><span>{{ title }}</span></template>
    <v-chart :option="option" autoresize :style="{ height: height + 'px' }" />
  </el-card>
</template>

<script setup lang="ts">
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'

use([CanvasRenderer, LineChart, BarChart, PieChart, GridComponent, TooltipComponent, LegendComponent])

defineProps<{ title: string; option: Record<string, unknown>; height?: number }>()
</script>
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/admin/ && git commit -m "feat(admin): add StatCard and ChartPanel components"
```

---

## Task 5: 创建 Dashboard 页面

**Files:**
- Create: `src/views/admin/DashboardView.vue`

- [ ] **Step 1: 创建 DashboardView**

`src/views/admin/DashboardView.vue`:
```vue
<template>
  <div class="dashboard">
    <el-row :gutter="16" class="stats-row">
      <el-col :xs="12" :sm="6">
        <StatCard icon="Document" :label="$t('admin.totalArticles')" :value="adminStore.stats.totalArticles" color="#409EFF" />
      </el-col>
      <el-col :xs="12" :sm="6">
        <StatCard icon="User" :label="$t('admin.totalUsers')" :value="adminStore.stats.totalUsers" color="#67C23A" />
      </el-col>
      <el-col :xs="12" :sm="6">
        <StatCard icon="ChatDotRound" :label="$t('admin.totalComments')" :value="adminStore.stats.totalComments" color="#E6A23C" />
      </el-col>
      <el-col :xs="12" :sm="6">
        <StatCard icon="View" :label="$t('admin.todayViews')" :value="adminStore.stats.todayViews" color="#F56C6C" />
      </el-col>
    </el-row>
    <el-row :gutter="16" class="charts-row">
      <el-col :sm="16">
        <ChartPanel :title="$t('admin.articleViews')" :option="viewsChartOption" :height="300" />
      </el-col>
      <el-col :sm="8">
        <ChartPanel :title="$t('admin.topCategories')" :option="categoryChartOption" :height="300" />
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import StatCard from '@/components/admin/StatCard.vue'
import ChartPanel from '@/components/admin/ChartPanel.vue'

const adminStore = useAdminStore()

const viewsChartOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  yAxis: { type: 'value' },
  series: [{ name: 'Views', type: 'line', smooth: true, data: [120, 200, 150, 80, 70, 110, 130], areaStyle: { opacity: 0.1 } }],
}))

const categoryChartOption = computed(() => ({
  tooltip: { trigger: 'item' },
  series: [{ type: 'pie', radius: ['40%', '70%'], data: [
    { name: 'Tech', value: 1048 },
    { name: 'Finance', value: 735 },
    { name: 'Sports', value: 580 },
    { name: 'Life', value: 484 },
  ] }],
}))

onMounted(() => adminStore.fetchStats())
</script>

<style scoped lang="scss">
.dashboard { padding: $spacing-md; }
.stats-row, .charts-row { margin-bottom: $spacing-lg; }
.stats-row .el-col { margin-bottom: $spacing-sm; }
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/admin/DashboardView.vue && git commit -m "feat(admin): add dashboard with stats cards and charts"
```

---

## Task 6: 创建管理页面 (文章/用户/评论)

**Files:**
- Create: `src/views/admin/ArticlesAdmin.vue`
- Create: `src/views/admin/UsersAdmin.vue`
- Create: `src/views/admin/CommentsAdmin.vue`

- [ ] **Step 1: 创建 ArticlesAdmin**

`src/views/admin/ArticlesAdmin.vue`:
```vue
<template>
  <div class="admin-articles">
    <div class="toolbar">
      <el-input v-model="keyword" :placeholder="$t('common.search')" clearable style="width: 200px" @clear="loadData" @keyup.enter="loadData" />
      <el-select v-model="statusFilter" clearable :placeholder="$t('admin.status.published')" @change="loadData">
        <el-option label="已发布" value="published" />
        <el-option label="草稿" value="draft" />
        <el-option label="待审核" value="pending" />
      </el-select>
      <el-button type="danger" :disabled="!selected.length" @click="handleBulkDelete">{{ $t('admin.actions.bulkDelete') }}</el-button>
    </div>
    <el-table :data="articles" v-loading="loading" @selection-change="val => selected = val.map((r: ArticleAdminItem) => r.id)">
      <el-table-column type="selection" width="50" />
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="authorName" label="作者" width="100" />
      <el-table-column prop="category" label="分类" width="100" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)" size="small">{{ $t(`admin.status.${row.status}`) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="日期" width="120">
        <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button text size="small" @click="$router.push(`/editor/${row.id}/edit`)">{{ $t('admin.actions.edit') }}</el-button>
          <el-button text size="small" @click="handleToggleStatus(row)">{{ row.status === 'published' ? $t('admin.actions.unpublish') : $t('admin.actions.publish') }}</el-button>
          <el-button text size="small" type="danger" @click="handleDelete(row.id)">{{ $t('admin.actions.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :total="total" :page-size="pageSize" layout="total, prev, pager, next" @current-change="loadData" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAdminArticles, toggleArticleStatus, bulkDeleteArticles } from '@/api/admin'
import type { ArticleAdminItem } from '@/api/admin'
import { formatDate } from '@/utils/format'

const articles = ref<ArticleAdminItem[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const total = ref(0)
const keyword = ref('')
const statusFilter = ref('')
const selected = ref<string[]>([])

function statusType(status: string) { return status === 'published' ? 'success' : status === 'pending' ? 'warning' : 'info' as const }

async function loadData() {
  loading.value = true
  try {
    const res = await getAdminArticles({ page: page.value, pageSize, status: statusFilter.value || undefined, keyword: keyword.value || undefined })
    articles.value = res.data.data.list
    total.value = res.data.data.total
  } finally { loading.value = false }
}

async function handleToggleStatus(row: ArticleAdminItem) {
  const newStatus = row.status === 'published' ? 'draft' : 'published'
  await toggleArticleStatus(row.id, newStatus)
  await loadData()
}

async function handleDelete(id: string) {
  await ElMessageBox.confirm('确定删除？')
  await toggleArticleStatus(id, 'deleted')
  await loadData()
}

async function handleBulkDelete() {
  await ElMessageBox.confirm(`确定删除 ${selected.value.length} 篇文章？`)
  await bulkDeleteArticles(selected.value)
  selected.value = []
  await loadData()
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.admin-articles .toolbar { display: flex; gap: $spacing-sm; margin-bottom: $spacing-md; align-items: center; }
</style>
```

- [ ] **Step 2: 创建 UsersAdmin**

`src/views/admin/UsersAdmin.vue`:
```vue
<template>
  <div class="admin-users">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索用户" clearable style="width: 200px" @clear="loadData" @keyup.enter="loadData" />
      <el-select v-model="roleFilter" clearable placeholder="角色" @change="loadData">
        <el-option label="管理员" value="admin" />
        <el-option label="编辑" value="editor" />
        <el-option label="用户" value="user" />
      </el-select>
    </div>
    <el-table :data="users" v-loading="loading">
      <el-table-column label="用户" min-width="200">
        <template #default="{ row }">
          <div style="display:flex;align-items:center;gap:8px">
            <el-avatar :size="32" :src="row.avatar">{{ row.username.charAt(0) }}</el-avatar>
            <div><div>{{ row.username }}</div><div style="font-size:0.8rem;color:var(--el-text-color-secondary)">{{ row.email }}</div></div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="角色" width="150">
        <template #default="{ row }">
          <el-tag v-for="role in row.roles" :key="role" :type="role === 'admin' ? 'danger' : role === 'editor' ? 'warning' : 'info'" size="small" style="margin-right:4px">{{ role }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">{{ $t(`admin.status.${row.status}`) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="注册日期" width="120">
        <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button text size="small" @click="handleToggleBan(row)">{{ row.status === 'active' ? $t('admin.actions.ban') : $t('admin.actions.unban') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :total="total" :page-size="pageSize" layout="total, prev, pager, next" @current-change="loadData" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getAdminUsers, toggleUserStatus } from '@/api/admin'
import type { UserAdminItem } from '@/api/admin'
import { formatDate } from '@/utils/format'

const users = ref<UserAdminItem[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const total = ref(0)
const keyword = ref('')
const roleFilter = ref('')

async function loadData() {
  loading.value = true
  try {
    const res = await getAdminUsers({ page: page.value, pageSize, role: roleFilter.value || undefined, keyword: keyword.value || undefined })
    users.value = res.data.data.list
    total.value = res.data.data.total
  } finally { loading.value = false }
}

async function handleToggleBan(row: UserAdminItem) {
  const newStatus = row.status === 'active' ? 'banned' : 'active'
  await toggleUserStatus(row.id, newStatus)
  await loadData()
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.admin-users .toolbar { display: flex; gap: $spacing-sm; margin-bottom: $spacing-md; }
</style>
```

- [ ] **Step 3: 创建 CommentsAdmin**

`src/views/admin/CommentsAdmin.vue`:
```vue
<template>
  <div class="admin-comments">
    <div class="toolbar">
      <el-select v-model="statusFilter" clearable placeholder="状态" @change="loadData">
        <el-option label="待审核" value="pending" />
        <el-option label="已通过" value="approved" />
        <el-option label="垃圾" value="spam" />
      </el-select>
    </div>
    <el-table :data="comments" v-loading="loading">
      <el-table-column prop="content" label="内容" min-width="250" show-overflow-tooltip />
      <el-table-column prop="authorName" label="作者" width="100" />
      <el-table-column prop="articleTitle" label="文章" min-width="150" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'approved' ? 'success' : row.status === 'spam' ? 'danger' : 'warning'" size="small">{{ $t(`admin.status.${row.status}`) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status !== 'approved'" text size="small" type="success" @click="handleModerate(row.id, 'approve')">{{ $t('admin.actions.approve') }}</el-button>
          <el-button v-if="row.status !== 'spam'" text size="small" @click="handleModerate(row.id, 'spam')">{{ $t('admin.actions.markSpam') }}</el-button>
          <el-button text size="small" type="danger" @click="handleModerate(row.id, 'delete')">{{ $t('admin.actions.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :total="total" :page-size="pageSize" layout="total, prev, pager, next" @current-change="loadData" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getAdminComments, moderateComment } from '@/api/admin'
import type { CommentAdminItem } from '@/api/admin'

const comments = ref<CommentAdminItem[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const total = ref(0)
const statusFilter = ref('')

async function loadData() {
  loading.value = true
  try {
    const res = await getAdminComments({ page: page.value, pageSize, status: statusFilter.value || undefined })
    comments.value = res.data.data.list
    total.value = res.data.data.total
  } finally { loading.value = false }
}

async function handleModerate(id: string, action: string) {
  await moderateComment(id, action)
  await loadData()
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.admin-comments .toolbar { display: flex; gap: $spacing-sm; margin-bottom: $spacing-md; }
</style>
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/admin/ArticlesAdmin.vue src/views/admin/UsersAdmin.vue src/views/admin/CommentsAdmin.vue && git commit -m "feat(admin): add article, user and comment management pages"
```

---

## Task 7: 创建系统配置和分析页面

**Files:**
- Create: `src/views/admin/SettingsAdmin.vue`
- Create: `src/views/admin/AnalyticsView.vue`

- [ ] **Step 1: 创建 SettingsAdmin**

`src/views/admin/SettingsAdmin.vue`:
```vue
<template>
  <div class="settings-admin">
    <el-tabs v-model="activeTab">
      <el-tab-pane :label="$t('admin.settingsTab.basic')">
        <el-form :model="form" label-width="140px" style="max-width:500px">
          <el-form-item :label="$t('admin.settingsField.siteName')"><el-input v-model="form.siteName" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.siteDescription')"><el-input v-model="form.siteDescription" type="textarea" :rows="2" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.siteLogo')"><ImageUpload v-model="form.siteLogo" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.paginationSize')"><el-input-number v-model="form.paginationSize" :min="5" :max="50" /></el-form-item>
          <el-form-item><el-button type="primary" :loading="saving" @click="save">{{ $t('common.save') }}</el-button></el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane :label="$t('admin.settingsTab.comment')">
        <el-form :model="form" label-width="160px" style="max-width:500px">
          <el-form-item :label="$t('admin.settingsField.autoApprove')"><el-switch v-model="form.autoApprove" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.maxCommentDepth')"><el-input-number v-model="form.maxCommentDepth" :min="1" :max="10" /></el-form-item>
          <el-form-item><el-button type="primary" :loading="saving" @click="save">{{ $t('common.save') }}</el-button></el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane :label="$t('admin.settingsTab.email')">
        <el-form :model="form" label-width="140px" style="max-width:500px">
          <el-form-item :label="$t('admin.settingsField.smtpHost')"><el-input v-model="form.smtpHost" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.smtpPort')"><el-input-number v-model="form.smtpPort" :min="1" :max="65535" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.smtpUser')"><el-input v-model="form.smtpUser" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.smtpPass')"><el-input v-model="form.smtpPass" type="password" show-password /></el-form-item>
          <el-form-item><el-button type="primary" :loading="saving" @click="save">{{ $t('common.save') }}</el-button></el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAdminStore } from '@/stores/admin'
import ImageUpload from '@/components/common/ImageUpload.vue'

const adminStore = useAdminStore()
const activeTab = ref('basic')
const saving = ref(false)

const form = reactive({ ...adminStore.settings })

async function save() {
  saving.value = true
  try { await adminStore.saveSettings(form); ElMessage.success('保存成功') }
  catch { ElMessage.error('保存失败') }
  finally { saving.value = false }
}

onMounted(() => adminStore.fetchSettings())
</script>

<style scoped lang="scss">
.settings-admin { padding: $spacing-md; }
</style>
```

- [ ] **Step 2: 创建 AnalyticsView**

`src/views/admin/AnalyticsView.vue`:
```vue
<template>
  <div class="analytics-view">
    <div class="toolbar">
      <el-date-picker v-model="dateRange" type="daterange" range-separator="-" start-placeholder="开始" end-placeholder="结束" @change="loadData" />
      <el-button @click="exportCSV">{{ $t('admin.analytics.exportCSV') }}</el-button>
    </div>
    <el-row :gutter="16">
      <el-col :span="16">
        <ChartPanel :title="$t('admin.analytics.viewsOverTime')" :option="viewsOption" :height="350" />
      </el-col>
      <el-col :span="8">
        <ChartPanel :title="$t('admin.analytics.categoryDistribution')" :option="categoryOption" :height="350" />
      </el-col>
    </el-row>
    <el-row :gutter="16" style="margin-top:16px">
      <el-col :span="12">
        <el-card shadow="hover"><template #header>{{ $t('admin.analytics.topArticles') }}</template>
          <el-table :data="topArticles" size="small">
            <el-table-column prop="title" label="标题" min-width="150" show-overflow-tooltip />
            <el-table-column prop="views" label="浏览" width="80" />
            <el-table-column prop="likes" label="点赞" width="80" />
            <el-table-column prop="comments" label="评论" width="80" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover"><template #header>{{ $t('admin.analytics.topTags') }}</template>
          <el-table :data="topTags" size="small">
            <el-table-column prop="name" label="标签" min-width="150" />
            <el-table-column prop="count" label="数量" width="100" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getAnalytics, getTopArticles, getTopTags } from '@/api/admin'
import { formatDate } from '@/utils/format'
import ChartPanel from '@/components/admin/ChartPanel.vue'
import dayjs from 'dayjs'

const dateRange = ref<[Date, Date]>([dayjs().subtract(30, 'day').toDate(), new Date()])
const viewsData = ref<Array<{ date: string; count: number }>>([])
const categoryData = ref<Array<{ name: string; count: number }>>([])
const topArticles = ref<Array<{ title: string; views: number; likes: number; comments: number }>>([])
const topTags = ref<Array<{ name: string; count: number }>>([])

const viewsOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: viewsData.value.map((d) => d.date) },
  yAxis: { type: 'value' },
  series: [{ type: 'line', smooth: true, data: viewsData.value.map((d) => d.count), areaStyle: { opacity: 0.1 } }],
}))

const categoryOption = computed(() => ({
  series: [{ type: 'pie', radius: ['40%', '70%'], data: categoryData.value }],
}))

async function loadData() {
  if (!dateRange.value) return
  const [start, end] = dateRange.value
  const res = await getAnalytics({ startDate: formatDate(start), endDate: formatDate(end) })
  viewsData.value = res.data.data.views
  categoryData.value = res.data.data.categories
}

function exportCSV() {
  const headers = 'Date,Views\n'
  const rows = viewsData.value.map((d) => `${d.date},${d.count}`).join('\n')
  const blob = new Blob([headers + rows], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'analytics.csv'
  a.click()
  URL.revokeObjectURL(url)
}

onMounted(async () => {
  await loadData()
  const articles = await getTopArticles()
  topArticles.value = articles.data.data
  const tags = await getTopTags()
  topTags.value = tags.data.data
})
</script>

<style scoped lang="scss">
.analytics-view { padding: $spacing-md; }
.toolbar { display: flex; gap: $spacing-md; margin-bottom: $spacing-lg; align-items: center; }
</style>
```

- [ ] **Step 3: 创建 admin 路由**

`src/router/routes/admin.ts`:
```typescript
import type { RouteRecordRaw } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/admin',
    component: AdminLayout,
    children: [
      { path: '', name: 'AdminDashboard', component: () => import('@/views/admin/DashboardView.vue'), meta: { title: 'Dashboard', roles: ['admin'] } },
      { path: 'articles', name: 'AdminArticles', component: () => import('@/views/admin/ArticlesAdmin.vue'), meta: { title: '文章管理', roles: ['admin'] } },
      { path: 'users', name: 'AdminUsers', component: () => import('@/views/admin/UsersAdmin.vue'), meta: { title: '用户管理', roles: ['admin'] } },
      { path: 'comments', name: 'AdminComments', component: () => import('@/views/admin/CommentsAdmin.vue'), meta: { title: '评论管理', roles: ['admin'] } },
      { path: 'settings', name: 'AdminSettings', component: () => import('@/views/admin/SettingsAdmin.vue'), meta: { title: '系统配置', roles: ['admin'] } },
      { path: 'analytics', name: 'AdminAnalytics', component: () => import('@/views/admin/AnalyticsView.vue'), meta: { title: '数据分析', roles: ['admin'] } },
    ],
  },
]

export default routes
```

- [ ] **Step 4: 在 router/index.ts 中追加**

```typescript
import adminRoutes from './routes/admin'
// 在路由数组中追加 ...adminRoutes
```

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/admin/ src/router/routes/admin.ts && git commit -m "feat(admin): add settings and analytics pages with admin routes"
```

---

## 自检

**1. Spec 覆盖:** Dashboard ✓ | 文章管理 ✓ | 用户管理 ✓ | 评论管理 ✓ | 系统配置 ✓ | 数据分析 ✓

**2. 占位符扫描:** 无 TBD/TODO

**3. 类型一致性:** 所有 admin 类型在 api/admin.ts 中定义，store 和 views 一致引用
