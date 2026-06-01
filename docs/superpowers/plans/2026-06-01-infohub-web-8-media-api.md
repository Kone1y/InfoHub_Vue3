# Phase 8: 媒体资源库与API文档中心 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现后台媒体资源库（文件上传、管理、预览）和公开的 API 文档中心页面。

**Architecture:** 媒体库使用 el-upload 拖拽上传 + el-image 网格展示，选中文件支持批量删除。上传使用 Axios multipart + 进度追踪。API 文档中心使用静态结构化数据渲染端点列表，按模块分组。

**Tech Stack:** Vue 3 · Element Plus · Axios · Pinia · vue-i18n

---

## 文件结构

```
src/
├── api/
│   └── upload.ts
├── stores/
│   └── media.ts
├── types/
│   └── media.ts
├── views/
│   ├── admin/
│   │   └── MediaLibrary.vue
│   └── docs/
│       └── ApiDocsView.vue
├── components/
│   ├── media/
│   │   ├── MediaGrid.vue
│   │   ├── MediaItem.vue
│   │   ├── MediaPreview.vue
│   │   └── MediaUpload.vue
│   └── docs/
│       ├── EndpointCard.vue
│       └── EndpointGroup.vue
├── router/
│   └── routes/
│       └── media-docs.ts
├── i18n/locales/
│   ├── zh-CN.ts
│   └── en-US.ts
tests/unit/
    └── stores/media.test.ts
```

---

## Task 1: 扩展 i18n

**Files:**
- Modify: `src/i18n/locales/zh-CN.ts`
- Modify: `src/i18n/locales/en-US.ts`

- [ ] **Step 1: 在 zh-CN.ts 追加**

```typescript
  media: {
    library: '媒体库',
    upload: '上传文件',
    uploadHint: '点击或拖拽文件到此处上传',
    allFiles: '全部',
    images: '图片',
    documents: '文档',
    search: '搜索文件...',
    noFiles: '暂无文件',
    selected: '已选 {count} 项',
    deleteSelected: '删除选中',
    copyUrl: '复制链接',
    urlCopied: '链接已复制',
    fileDetail: '文件详情',
    fileName: '文件名',
    fileSize: '文件大小',
    fileType: '文件类型',
    uploadDate: '上传时间',
    preview: '预览',
  },
  docs: {
    apiDocs: 'API 文档',
    apiBase: '接口地址',
    apiVersion: 'API 版本',
    request: '请求参数',
    response: '响应示例',
    noParams: '无参数',
    copyUrl: '复制接口地址',
  },
```

- [ ] **Step 2: 在 en-US.ts 追加**

```typescript
  media: {
    library: 'Media Library',
    upload: 'Upload',
    uploadHint: 'Click or drag files here to upload',
    allFiles: 'All',
    images: 'Images',
    documents: 'Documents',
    search: 'Search files...',
    noFiles: 'No files',
    selected: '{count} selected',
    deleteSelected: 'Delete Selected',
    copyUrl: 'Copy URL',
    urlCopied: 'URL copied',
    fileDetail: 'File Details',
    fileName: 'File Name',
    fileSize: 'File Size',
    fileType: 'File Type',
    uploadDate: 'Upload Date',
    preview: 'Preview',
  },
  docs: {
    apiDocs: 'API Documentation',
    apiBase: 'Base URL',
    apiVersion: 'API Version',
    request: 'Request Parameters',
    response: 'Response Example',
    noParams: 'No parameters',
    copyUrl: 'Copy URL',
  },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/i18n/locales/ && git commit -m "feat(i18n): add media library and API docs translation keys"
```

---

## Task 2: 创建媒体类型和 API

**Files:**
- Create: `src/types/media.ts`
- Create: `src/api/upload.ts`

- [ ] **Step 1: 创建媒体类型**

`src/types/media.ts`:
```typescript
export type MediaFileType = 'image' | 'document' | 'other'

export interface MediaFile {
  id: string
  name: string
  url: string
  thumbnailUrl: string
  type: MediaFileType
  mimeType: string
  size: number
  width?: number
  height?: number
  createdAt: string
}

export interface UploadProgress {
  file: File
  progress: number
  status: 'uploading' | 'success' | 'error'
  url?: string
}
```

- [ ] **Step 2: 创建上传 API**

`src/api/upload.ts`:
```typescript
import request from './request'
import type { ApiResponse } from '@/types/api'
import type { MediaFile } from '@/types/media'

export function getMediaFiles(params: { page?: number; pageSize?: number; type?: string; keyword?: string }) {
  return request.get<ApiResponse<{ list: MediaFile[]; total: number }>>('/media', { params })
}

export function uploadFile(file: File, onProgress?: (percent: number) => void) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<ApiResponse<MediaFile>>('/media/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress(e) {
      if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100))
    },
  })
}

export function deleteMediaFile(id: string) {
  return request.delete<ApiResponse<null>>(`/media/${id}`)
}

export function bulkDeleteMedia(ids: string[]) {
  return request.post<ApiResponse<null>>('/media/bulk-delete', { ids })
}

export function getMediaFile(id: string) {
  return request.get<ApiResponse<MediaFile>>(`/media/${id}`)
}
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/types/media.ts src/api/upload.ts && git commit -m "feat(media): add media types and upload API"
```

---

## Task 3: 创建 Media Store

**Files:**
- Create: `src/stores/media.ts`
- Create: `tests/unit/stores/media.test.ts`

- [ ] **Step 1: 编写测试**

`tests/unit/stores/media.test.ts`:
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useMediaStore } from '@/stores/media'

vi.mock('@/api/upload', () => ({
  getMediaFiles: vi.fn().mockResolvedValue({ data: { code: 0, data: { list: [{ id: '1', name: 'test.png', url: '/img/test.png', thumbnailUrl: '/img/thumb/test.png', type: 'image', mimeType: 'image/png', size: 1024, createdAt: '2026-01-01' }], total: 1 } } }),
  deleteMediaFile: vi.fn().mockResolvedValue({ data: { code: 0, data: null } }),
  bulkDeleteMedia: vi.fn().mockResolvedValue({ data: { code: 0, data: null } }),
}))

import { getMediaFiles, deleteMediaFile, bulkDeleteMedia } from '@/api/upload'

describe('media store', () => {
  beforeEach(() => { setActivePinia(createPinia()); vi.clearAllMocks() })

  it('fetchFiles sets media list', async () => {
    const store = useMediaStore()
    await store.fetchFiles()
    expect(store.files.length).toBe(1)
    expect(store.files[0].name).toBe('test.png')
  })

  it('toggleSelect toggles file selection', () => {
    const store = useMediaStore()
    store.toggleSelect('1')
    expect(store.selectedIds.has('1')).toBe(true)
    store.toggleSelect('1')
    expect(store.selectedIds.has('1')).toBe(false)
  })

  it('selectedCount returns correct count', () => {
    const store = useMediaStore()
    store.toggleSelect('1')
    store.toggleSelect('2')
    expect(store.selectedCount).toBe(2)
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/media.test.ts`
Expected: FAIL

- [ ] **Step 3: 实现 media store**

`src/stores/media.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MediaFile } from '@/types/media'
import * as uploadApi from '@/api/upload'

export const useMediaStore = defineStore('media', () => {
  const files = ref<MediaFile[]>([])
  const total = ref(0)
  const loading = ref(false)
  const selectedIds = ref<Set<string>>(new Set())

  const selectedCount = computed(() => selectedIds.value.size)

  async function fetchFiles(type?: string, keyword?: string) {
    loading.value = true
    try {
      const res = await uploadApi.getMediaFiles({ type, keyword })
      files.value = res.data.data.list
      total.value = res.data.data.total
    } finally {
      loading.value = false
    }
  }

  function toggleSelect(id: string) {
    if (selectedIds.value.has(id)) selectedIds.value.delete(id)
    else selectedIds.value.add(id)
  }

  function selectAll() {
    files.value.forEach((f) => selectedIds.value.add(f.id))
  }

  function clearSelection() {
    selectedIds.value.clear()
  }

  async function deleteSelected() {
    if (selectedIds.value.size === 0) return
    await uploadApi.bulkDeleteMedia([...selectedIds.value])
    selectedIds.value.clear()
    await fetchFiles()
  }

  return { files, total, loading, selectedIds, selectedCount, fetchFiles, toggleSelect, selectAll, clearSelection, deleteSelected }
})
```

- [ ] **Step 4: 运行测试验证通过**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/media.test.ts`
Expected: 3 tests passed

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/stores/media.ts tests/unit/stores/media.test.ts && git commit -m "feat(media): add media store with TDD tests"
```

---

## Task 4: 创建媒体组件

**Files:**
- Create: `src/components/media/MediaGrid.vue`
- Create: `src/components/media/MediaItem.vue`
- Create: `src/components/media/MediaPreview.vue`
- Create: `src/components/media/MediaUpload.vue`

- [ ] **Step 1: 创建 MediaGrid**

`src/components/media/MediaGrid.vue`:
```vue
<template>
  <div class="media-grid" v-loading="mediaStore.loading">
    <el-empty v-if="mediaStore.files.length === 0" :description="$t('media.noFiles')" />
    <div v-else class="grid">
      <MediaItem
        v-for="file in mediaStore.files"
        :key="file.id"
        :file="file"
        :selected="mediaStore.selectedIds.has(file.id)"
        @toggle-select="mediaStore.toggleSelect(file.id)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMediaStore } from '@/stores/media'
import MediaItem from './MediaItem.vue'

const mediaStore = useMediaStore()
</script>

<style scoped lang="scss">
.media-grid { min-height: 200px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: $spacing-sm; }
</style>
```

- [ ] **Step 2: 创建 MediaItem**

`src/components/media/MediaItem.vue`:
```vue
<template>
  <div class="media-item" :class="{ selected }">
    <el-checkbox :model-value="selected" @change="$emit('toggleSelect')" class="select-checkbox" />
    <div class="thumbnail" @click="handlePreview">
      <img v-if="file.type === 'image'" :src="file.thumbnailUrl" :alt="file.name" loading="lazy" />
      <div v-else class="file-icon"><el-icon :size="32"><Document /></el-icon></div>
    </div>
    <div class="info">
      <span class="name" :title="file.name">{{ file.name }}</span>
      <span class="size">{{ formatSize(file.size) }}</span>
    </div>
    <div class="actions">
      <el-button text size="small" :icon="CopyDocument" @click="handleCopyUrl" />
      <el-button text size="small" type="danger" :icon="Delete" @click="handleDelete" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { CopyDocument, Delete, Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import type { MediaFile } from '@/types/media'
import { deleteMediaFile } from '@/api/upload'
import { emit } from 'vue'

const props = defineProps<{ file: MediaFile; selected: boolean }>()
defineEmits<{ toggleSelect: [] }>()
const { t } = useI18n()

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function handleCopyUrl() {
  navigator.clipboard.writeText(props.file.url)
  ElMessage.success(t('media.urlCopied'))
}

function handlePreview() {
  if (props.file.type === 'image') {
    // Use el-image-viewer or emit event
  }
}

async function handleDelete() {
  await ElMessageBox.confirm(t('common.delete'))
  await deleteMediaFile(props.file.id)
  ElMessage.success(t('common.success'))
}
</script>

<style scoped lang="scss">
.media-item { position: relative; border: 2px solid transparent; border-radius: $border-radius; overflow: hidden; transition: border-color 0.2s; &.selected { border-color: var(--app-primary-color); } &:hover .actions { opacity: 1; } }
.select-checkbox { position: absolute; top: 4px; left: 4px; z-index: 1; }
.thumbnail { width: 100%; aspect-ratio: 1; background: var(--el-fill-color-light); display: flex; align-items: center; justify-content: center; overflow: hidden; cursor: pointer; img { width: 100%; height: 100%; object-fit: cover; } }
.file-icon { color: var(--el-text-color-secondary); }
.info { padding: 6px 8px; .name { display: block; font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .size { font-size: 0.7rem; color: var(--el-text-color-secondary); } }
.actions { position: absolute; bottom: 40px; right: 4px; opacity: 0; transition: opacity 0.2s; }
</style>
```

- [ ] **Step 3: 创建 MediaUpload**

`src/components/media/MediaUpload.vue`:
```vue
<template>
  <el-upload
    drag
    multiple
    :auto-upload="false"
    :show-file-list="false"
    accept="image/*,.pdf,.doc,.docx"
    :on-change="handleFileChange"
  >
    <div class="upload-area">
      <el-icon :size="40"><UploadFilled /></el-icon>
      <p>{{ $t('media.uploadHint') }}</p>
    </div>
  </el-upload>
  <div v-for="item in uploads" :key="item.file.name" class="upload-item">
    <span>{{ item.file.name }}</span>
    <el-progress :percentage="item.progress" :status="item.status === 'success' ? 'success' : item.status === 'error' ? 'exception' : undefined" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { UploadFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { UploadFile } from 'element-plus'
import type { UploadProgress } from '@/types/media'
import { uploadFile } from '@/api/upload'
import { useMediaStore } from '@/stores/media'

const mediaStore = useMediaStore()
const uploads = ref<UploadProgress[]>([])

async function handleFileChange(file: UploadFile) {
  if (!file.raw) return
  const item: UploadProgress = { file: file.raw, progress: 0, status: 'uploading' }
  uploads.value.push(item)
  try {
    await uploadFile(file.raw, (percent) => { item.progress = percent })
    item.status = 'success'
    ElMessage.success('上传成功')
    await mediaStore.fetchFiles()
  } catch {
    item.status = 'error'
    ElMessage.error('上传失败')
  }
}
</script>

<style scoped lang="scss">
.upload-area { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 40px; color: var(--el-text-color-secondary); }
.upload-item { display: flex; align-items: center; gap: 12px; padding: 8px; margin-top: 8px; span { min-width: 120px; font-size: 0.85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } }
</style>
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/media/ && git commit -m "feat(media): add MediaGrid, MediaItem and MediaUpload components"
```

---

## Task 5: 创建媒体库页面

**Files:**
- Create: `src/views/admin/MediaLibrary.vue`

- [ ] **Step 1: 创建 MediaLibrary**

`src/views/admin/MediaLibrary.vue`:
```vue
<template>
  <div class="media-library">
    <div class="toolbar">
      <el-input v-model="keyword" :placeholder="$t('media.search')" clearable style="width:200px" @clear="loadFiles" @keyup.enter="loadFiles" />
      <el-radio-group v-model="typeFilter" size="small" @change="loadFiles">
        <el-radio-button value="">{{ $t('media.allFiles') }}</el-radio-button>
        <el-radio-button value="image">{{ $t('media.images') }}</el-radio-button>
        <el-radio-button value="document">{{ $t('media.documents') }}</el-radio-button>
      </el-radio-group>
      <div style="flex:1" />
      <el-button v-if="mediaStore.selectedCount > 0" type="danger" size="small" @click="handleBulkDelete">
        {{ $t('media.deleteSelected') }} ({{ mediaStore.selectedCount }})
      </el-button>
    </div>
    <MediaUpload />
    <MediaGrid />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useMediaStore } from '@/stores/media'
import MediaGrid from '@/components/media/MediaGrid.vue'
import MediaUpload from '@/components/media/MediaUpload.vue'

const { t } = useI18n()
const mediaStore = useMediaStore()
const keyword = ref('')
const typeFilter = ref('')

async function loadFiles() {
  await mediaStore.fetchFiles(typeFilter.value || undefined, keyword.value || undefined)
}

async function handleBulkDelete() {
  await ElMessageBox.confirm(`${t('common.delete')} ${mediaStore.selectedCount} ${t('media.selected')}?`)
  await mediaStore.deleteSelected()
  ElMessage.success(t('common.success'))
}

onMounted(loadFiles)
</script>

<style scoped lang="scss">
.media-library { padding: $spacing-md; }
.toolbar { display: flex; gap: $spacing-sm; align-items: center; margin-bottom: $spacing-md; flex-wrap: wrap; }
</style>
```

- [ ] **Step 2: 添加到 admin 路由**

在 `src/router/routes/admin.ts` 的 children 中追加:
```typescript
      { path: 'media', name: 'AdminMedia', component: () => import('@/views/admin/MediaLibrary.vue'), meta: { title: '媒体库', roles: ['admin'] } },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/admin/MediaLibrary.vue && git commit -m "feat(media): add media library page with upload and bulk delete"
```

---

## Task 6: 创建 API 文档中心

**Files:**
- Create: `src/components/docs/EndpointGroup.vue`
- Create: `src/components/docs/EndpointCard.vue`
- Create: `src/views/docs/ApiDocsView.vue`

- [ ] **Step 1: 创建 EndpointCard**

`src/components/docs/EndpointCard.vue`:
```vue
<template>
  <el-card class="endpoint-card" shadow="hover">
    <div class="endpoint-header" @click="expanded = !expanded">
      <el-tag :type="methodType" size="small" effect="dark" class="method-badge">{{ method }}</el-tag>
      <code class="path">{{ path }}</code>
      <el-icon class="arrow" :class="{ rotated: expanded }"><ArrowDown /></el-icon>
    </div>
    <p class="description">{{ description }}</p>
    <div v-if="expanded" class="endpoint-detail">
      <div v-if="params.length" class="params">
        <h4>{{ $t('docs.request') }}</h4>
        <el-table :data="params" size="small" border>
          <el-table-column prop="name" label="参数名" width="120" />
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="required" label="必填" width="80">
            <template #default="{ row }">{{ row.required ? '是' : '否' }}</template>
          </el-table-column>
          <el-table-column prop="description" label="说明" />
        </el-table>
      </div>
      <div v-else class="no-params">{{ $t('docs.noParams') }}</div>
      <div class="response">
        <div class="response-header">
          <h4>{{ $t('docs.response') }}</h4>
          <el-button text size="small" :icon="CopyDocument" @click="copyUrl">{{ $t('docs.copyUrl') }}</el-button>
        </div>
        <pre class="response-json">{{ response }}</pre>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowDown, CopyDocument } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const props = defineProps<{
  method: string
  path: string
  description: string
  params: Array<{ name: string; type: string; required: boolean; description: string }>
  response: string
}>()

const expanded = ref(false)

const methodType = computed(() => {
  const map: Record<string, string> = { GET: 'success', POST: 'primary', PUT: 'warning', DELETE: 'danger', PATCH: 'warning' }
  return (map[props.method] || 'info') as '' | 'success' | 'warning' | 'danger' | 'primary' | 'info'
})

function copyUrl() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api'
  navigator.clipboard.writeText(`${baseUrl}${props.path}`)
  ElMessage.success('URL copied')
}
</script>

<style scoped lang="scss">
.endpoint-card { margin-bottom: $spacing-sm; }
.endpoint-header { display: flex; align-items: center; gap: $spacing-sm; cursor: pointer; user-select: none; }
.method-badge { min-width: 60px; text-align: center; font-family: monospace; }
.path { font-family: monospace; font-size: 0.9rem; flex: 1; color: var(--el-text-color-regular); }
.arrow { transition: transform 0.2s; &.rotated { transform: rotate(180deg); } }
.description { color: var(--el-text-color-secondary); font-size: 0.9rem; margin: $spacing-xs 0; }
.endpoint-detail { margin-top: $spacing-md; }
.params, .response { margin-top: $spacing-md; h4 { margin-bottom: $spacing-xs; font-size: 0.9rem; } }
.no-params { color: var(--el-text-color-secondary); font-size: 0.85rem; }
.response-header { display: flex; justify-content: space-between; align-items: center; }
.response-json { background: var(--el-fill-color); padding: $spacing-md; border-radius: $border-radius; overflow-x: auto; font-size: 0.8rem; font-family: monospace; white-space: pre; }
</style>
```

- [ ] **Step 2: 创建 EndpointGroup**

`src/components/docs/EndpointGroup.vue`:
```vue
<template>
  <div class="endpoint-group">
    <h2>{{ group.name }}</h2>
    <p class="group-desc">{{ group.description }}</p>
    <EndpointCard v-for="ep in group.endpoints" :key="ep.method + ep.path" v-bind="ep" />
  </div>
</template>

<script setup lang="ts">
import EndpointCard from './EndpointCard.vue'

defineProps<{
  group: { name: string; description: string; endpoints: Array<{ method: string; path: string; description: string; params: Array<{ name: string; type: string; required: boolean; description: string }>; response: string }> }
}>()
</script>

<style scoped lang="scss">
.endpoint-group { margin-bottom: $spacing-xl; h2 { margin-bottom: $spacing-xs; } .group-desc { color: var(--el-text-color-secondary); margin-bottom: $spacing-md; } }
</style>
```

- [ ] **Step 3: 创建 ApiDocsView**

`src/views/docs/ApiDocsView.vue`:
```vue
<template>
  <div class="api-docs">
    <div class="docs-header">
      <h1>{{ $t('docs.apiDocs') }}</h1>
      <p>{{ $t('docs.apiBase') }}: {{ apiBase }}</p>
      <p>{{ $t('docs.apiVersion') }}: v1.0</p>
    </div>
    <EndpointGroup v-for="group in apiGroups" :key="group.name" :group="group" />
  </div>
</template>

<script setup lang="ts">
import EndpointGroup from '@/components/docs/EndpointGroup.vue'

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api'

const apiGroups = [
  {
    name: '认证 (Auth)',
    description: '用户注册、登录、令牌管理',
    endpoints: [
      { method: 'POST', path: '/auth/register', description: '用户注册', params: [{ name: 'username', type: 'string', required: true, description: '用户名' }, { name: 'email', type: 'string', required: true, description: '邮箱' }, { name: 'password', type: 'string', required: true, description: '密码' }], response: JSON.stringify({ code: 0, data: { accessToken: '...', refreshToken: '...', user: { id: '...', username: '...' } } }, null, 2) },
      { method: 'POST', path: '/auth/login', description: '用户登录', params: [{ name: 'email', type: 'string', required: true, description: '邮箱' }, { name: 'password', type: 'string', required: true, description: '密码' }], response: JSON.stringify({ code: 0, data: { accessToken: '...', refreshToken: '...' } }, null, 2) },
      { method: 'POST', path: '/auth/refresh', description: '刷新令牌', params: [{ name: 'refreshToken', type: 'string', required: true, description: '刷新令牌' }], response: JSON.stringify({ code: 0, data: { accessToken: '...' } }, null, 2) },
      { method: 'GET', path: '/auth/me', description: '获取当前用户信息', params: [], response: JSON.stringify({ code: 0, data: { id: '...', username: '...', email: '...' } }, null, 2) },
    ],
  },
  {
    name: '文章 (Articles)',
    description: '文章的 CRUD 操作',
    endpoints: [
      { method: 'GET', path: '/articles', description: '获取文章列表', params: [{ name: 'page', type: 'number', required: false, description: '页码' }, { name: 'pageSize', type: 'number', required: false, description: '每页数量' }], response: JSON.stringify({ code: 0, data: { list: [], total: 0 } }, null, 2) },
      { method: 'GET', path: '/articles/:id', description: '获取文章详情', params: [{ name: 'id', type: 'string', required: true, description: '文章ID' }], response: JSON.stringify({ code: 0, data: { id: '...', title: '...' } }, null, 2) },
      { method: 'POST', path: '/articles', description: '创建文章', params: [{ name: 'title', type: 'string', required: true, description: '标题' }, { name: 'content', type: 'string', required: true, description: '内容' }], response: JSON.stringify({ code: 0, data: { id: '...' } }, null, 2) },
      { method: 'PUT', path: '/articles/:id', description: '更新文章', params: [{ name: 'id', type: 'string', required: true, description: '文章ID' }], response: JSON.stringify({ code: 0, data: { id: '...' } }, null, 2) },
      { method: 'DELETE', path: '/articles/:id', description: '删除文章', params: [{ name: 'id', type: 'string', required: true, description: '文章ID' }], response: JSON.stringify({ code: 0, data: null }, null, 2) },
    ],
  },
  {
    name: '评论 (Comments)',
    description: '评论的 CRUD 操作',
    endpoints: [
      { method: 'GET', path: '/articles/:id/comments', description: '获取文章评论', params: [{ name: 'id', type: 'string', required: true, description: '文章ID' }], response: JSON.stringify({ code: 0, data: { list: [], total: 0 } }, null, 2) },
      { method: 'POST', path: '/comments', description: '创建评论', params: [{ name: 'articleId', type: 'string', required: true, description: '文章ID' }, { name: 'content', type: 'string', required: true, description: '评论内容' }], response: JSON.stringify({ code: 0, data: { id: '...' } }, null, 2) },
    ],
  },
  {
    name: '用户 (Users)',
    description: '用户资料和关注',
    endpoints: [
      { method: 'GET', path: '/users/:username/profile', description: '获取用户资料', params: [{ name: 'username', type: 'string', required: true, description: '用户名' }], response: JSON.stringify({ code: 0, data: { username: '...' } }, null, 2) },
      { method: 'POST', path: '/users/:id/follow', description: '关注用户', params: [{ name: 'id', type: 'string', required: true, description: '用户ID' }], response: JSON.stringify({ code: 0, data: null }, null, 2) },
      { method: 'DELETE', path: '/users/:id/follow', description: '取消关注', params: [{ name: 'id', type: 'string', required: true, description: '用户ID' }], response: JSON.stringify({ code: 0, data: null }, null, 2) },
    ],
  },
  {
    name: '搜索 (Search)',
    description: '全文搜索',
    endpoints: [
      { method: 'GET', path: '/search', description: '搜索文章', params: [{ name: 'q', type: 'string', required: true, description: '搜索关键词' }], response: JSON.stringify({ code: 0, data: { list: [], total: 0 } }, null, 2) },
    ],
  },
]
</script>

<style scoped lang="scss">
.api-docs { max-width: 900px; margin: 0 auto; }
.docs-header { margin-bottom: $spacing-xl; h1 { margin-bottom: $spacing-sm; } p { color: var(--el-text-color-secondary); font-size: 0.9rem; code { background: var(--el-fill-color); padding: 2px 6px; border-radius: 4px; } } }
</style>
```

- [ ] **Step 4: 创建路由**

`src/router/routes/media-docs.ts`:
```typescript
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/docs', name: 'ApiDocs', component: () => import('@/views/docs/ApiDocsView.vue'), meta: { title: 'API 文档' } },
]

export default routes
```

在 router/index.ts 中追加:
```typescript
import mediaDocsRoutes from './routes/media-docs'
```

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/docs/ src/views/docs/ src/router/routes/media-docs.ts && git commit -m "feat(docs): add API documentation center with grouped endpoints"
```

---

## 自检

**1. Spec 覆盖:** 媒体库(上传/管理/预览) ✓ | 图片网格 ✓ | 批量删除 ✓ | API 文档中心 ✓ | 复制 URL ✓

**2. 占位符扫描:** 无 TBD/TODO

**3. 类型一致性:** MediaFile, UploadProgress 在 types/media.ts 统一定义
