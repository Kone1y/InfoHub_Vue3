# Phase 4: 内容管理与发布 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现 Markdown 文章编辑器、文章列表与详情页、分类和标签管理系统。

**Architecture:** 使用 markdown-it 渲染 Markdown，搭配 highlight.js 代码高亮。编辑器分为工具栏+编辑区+预览区三栏布局。Content store 管理文章、分类和标签数据，使用分页 composable 处理列表页。

**Tech Stack:** Vue 3 · markdown-it · highlight.js · Element Plus · Pinia · dayjs

---

## 文件结构

```
src/
├── api/
│   ├── article.ts
│   ├── category.ts
│   └── tag.ts
├── stores/
│   └── content.ts
├── types/
│   └── article.ts
├── views/
│   ├── content/
│   │   ├── ArticleListView.vue
│   │   ├── ArticleView.vue
│   │   ├── CategoryView.vue
│   │   ├── TagView.vue
│   │   └── CategoryListView.vue
│   ├── editor/
│   │   ├── ArticleEditor.vue
│   │   └── MarkdownEditor.vue
├── components/
│   ├── common/
│   │   ├── ArticleCard.vue
│   │   ├── CategoryTag.vue
│   │   ├── ImageUpload.vue
│   │   └── RichText.vue
├── composables/
│   ├── usePagination.ts
│   └── useUpload.ts
├── utils/
│   └── format.ts
├── router/
│   └── routes/
│       └── content.ts
├── i18n/locales/
│   ├── zh-CN.ts
│   └── en-US.ts
tests/unit/
    ├── stores/content.test.ts
    └── composables/usePagination.test.ts
```

---

## Task 1: 定义内容类型

**Files:**
- Create: `src/types/article.ts`

- [ ] **Step 1: 创建内容类型**

`src/types/article.ts`:
```typescript
export interface Article {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string
  cover: string
  categoryId: string
  tags: Tag[]
  authorId: string
  authorName: string
  authorAvatar: string
  status: ArticleStatus
  viewCount: number
  likeCount: number
  commentCount: number
  createdAt: string
  updatedAt: string
}

export type ArticleStatus = 'published' | 'draft' | 'pending'

export interface ArticleCreatePayload {
  title: string
  content: string
  excerpt: string
  cover: string
  categoryId: string
  tags: string[]
  status: ArticleStatus
}

export interface ArticleUpdatePayload extends Partial<ArticleCreatePayload> {}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  parentId: string | null
  articleCount: number
  children?: Category[]
}

export interface Tag {
  id: string
  name: string
  slug: string
  articleCount: number
}
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/types/article.ts && git commit -m "feat(content): add article, category and tag type definitions"
```

---

## Task 2: 扩展 i18n

**Files:**
- Modify: `src/i18n/locales/zh-CN.ts`
- Modify: `src/i18n/locales/en-US.ts`

- [ ] **Step 1: 在 zh-CN.ts 追加**

```typescript
  content: {
    articles: '文章',
    categories: '分类',
    tags: '标签',
    allArticles: '全部文章',
    latest: '最新',
    popular: '热门',
    readMore: '阅读更多',
    publishedAt: '发布于',
    readingTime: '{min} 分钟阅读',
    views: '{count} 阅读',
    prevArticle: '上一篇',
    nextArticle: '下一篇',
    noArticles: '暂无文章',
    noCategories: '暂无分类',
    noTags: '暂无标签',
    editor: {
      newArticle: '写文章',
      editArticle: '编辑文章',
      title: '文章标题',
      content: '正文内容',
      excerpt: '摘要',
      category: '分类',
      selectCategory: '选择分类',
      addTags: '添加标签',
      coverImage: '封面图片',
      uploadCover: '上传封面',
      publish: '发布',
      saveDraft: '保存草稿',
      preview: '预览',
      autoSaved: '已自动保存',
      leaveConfirm: '文章尚未保存，确定要离开吗？',
    },
  },
```

- [ ] **Step 2: 在 en-US.ts 追加**

```typescript
  content: {
    articles: 'Articles',
    categories: 'Categories',
    tags: 'Tags',
    allArticles: 'All Articles',
    latest: 'Latest',
    popular: 'Popular',
    readMore: 'Read More',
    publishedAt: 'Published on',
    readingTime: '{min} min read',
    views: '{count} views',
    prevArticle: 'Previous',
    nextArticle: 'Next',
    noArticles: 'No articles yet',
    noCategories: 'No categories yet',
    noTags: 'No tags yet',
    editor: {
      newArticle: 'New Article',
      editArticle: 'Edit Article',
      title: 'Article Title',
      content: 'Content',
      excerpt: 'Excerpt',
      category: 'Category',
      selectCategory: 'Select category',
      addTags: 'Add tags',
      coverImage: 'Cover Image',
      uploadCover: 'Upload cover',
      publish: 'Publish',
      saveDraft: 'Save Draft',
      preview: 'Preview',
      autoSaved: 'Auto-saved',
      leaveConfirm: 'Article is unsaved. Are you sure you want to leave?',
    },
  },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/i18n/locales/ && git commit -m "feat(i18n): add content-related translation keys"
```

---

## Task 3: 创建内容 API 层

**Files:**
- Create: `src/api/article.ts`
- Create: `src/api/category.ts`
- Create: `src/api/tag.ts`

- [ ] **Step 1: 创建 article API**

`src/api/article.ts`:
```typescript
import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { Article, ArticleCreatePayload, ArticleUpdatePayload } from '@/types/article'

export function getArticles(params: { page: number; pageSize: number; category?: string; sort?: string }) {
  return request.get<ApiResponse<PaginatedData<Article>>>('/articles', { params })
}

export function getArticle(idOrSlug: string) {
  return request.get<ApiResponse<Article>>(`/articles/${idOrSlug}`)
}

export function createArticle(data: ArticleCreatePayload) {
  return request.post<ApiResponse<Article>>('/articles', data)
}

export function updateArticle(id: string, data: ArticleUpdatePayload) {
  return request.put<ApiResponse<Article>>(`/articles/${id}`, data)
}

export function deleteArticle(id: string) {
  return request.delete<ApiResponse<null>>(`/articles/${id}`)
}

export function getAdjacentArticles(id: string) {
  return request.get<ApiResponse<{ prev: Article | null; next: Article | null }>>(`/articles/${id}/adjacent`)
}
```

- [ ] **Step 2: 创建 category API**

`src/api/category.ts`:
```typescript
import request from './request'
import type { ApiResponse } from '@/types/api'
import type { Category } from '@/types/article'

export function getCategories() {
  return request.get<ApiResponse<Category[]>>('/categories')
}

export function getCategory(slug: string) {
  return request.get<ApiResponse<Category>>(`/categories/${slug}`)
}

export function createCategory(data: { name: string; slug: string; description: string; parentId?: string }) {
  return request.post<ApiResponse<Category>>('/categories', data)
}

export function updateCategory(id: string, data: Partial<{ name: string; slug: string; description: string }>) {
  return request.put<ApiResponse<Category>>(`/categories/${id}`, data)
}

export function deleteCategory(id: string) {
  return request.delete<ApiResponse<null>>(`/categories/${id}`)
}
```

- [ ] **Step 3: 创建 tag API**

`src/api/tag.ts`:
```typescript
import request from './request'
import type { ApiResponse } from '@/types/api'
import type { Tag } from '@/types/article'

export function getTags() {
  return request.get<ApiResponse<Tag[]>>('/tags')
}

export function getTag(slug: string) {
  return request.get<ApiResponse<Tag>>(`/tags/${slug}`)
}

export function createTag(data: { name: string; slug: string }) {
  return request.post<ApiResponse<Tag>>('/tags', data)
}

export function deleteTag(id: string) {
  return request.delete<ApiResponse<null>>(`/tags/${id}`)
}
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/api/article.ts src/api/category.ts src/api/tag.ts && git commit -m "feat(content): add article, category and tag API layers"
```

---

## Task 4: 创建 usePagination composable (TDD)

**Files:**
- Create: `src/composables/usePagination.ts`
- Create: `tests/unit/composables/usePagination.test.ts`

- [ ] **Step 1: 编写测试**

`tests/unit/composables/usePagination.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { usePagination } from '@/composables/usePagination'

describe('usePagination', () => {
  it('initializes with defaults', () => {
    const { page, pageSize, total, offset } = usePagination()
    expect(page.value).toBe(1)
    expect(pageSize.value).toBe(10)
    expect(total.value).toBe(0)
    expect(offset.value).toBe(0)
  })

  it('computes correct offset', () => {
    const { page, offset } = usePagination({ page: 3, pageSize: 10 })
    expect(offset.value).toBe(20)
  })

  it('setPage updates page', () => {
    const { page, setPage } = usePagination()
    setPage(5)
    expect(page.value).toBe(5)
  })

  it('hasNext and hasPrev', () => {
    const { hasNext, hasPrev, setTotal, setPage } = usePagination({ pageSize: 2 })
    setTotal(5)
    expect(hasPrev.value).toBe(false)
    expect(hasNext.value).toBe(true)
    setPage(3)
    expect(hasPrev.value).toBe(true)
    expect(hasNext.value).toBe(false)
  })

  it('totalPages computed', () => {
    const { totalPages, setTotal } = usePagination({ pageSize: 3 })
    setTotal(10)
    expect(totalPages.value).toBe(4)
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/composables/usePagination.test.ts`
Expected: FAIL

- [ ] **Step 3: 实现 usePagination**

`src/composables/usePagination.ts`:
```typescript
import { ref, computed } from 'vue'

interface PaginationOptions {
  page?: number
  pageSize?: number
  total?: number
}

export function usePagination(options: PaginationOptions = {}) {
  const page = ref(options.page ?? 1)
  const pageSize = ref(options.pageSize ?? 10)
  const total = ref(options.total ?? 0)

  const offset = computed(() => (page.value - 1) * pageSize.value)
  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))
  const hasNext = computed(() => page.value < totalPages.value)
  const hasPrev = computed(() => page.value > 1)

  function setPage(p: number) { page.value = p }
  function setTotal(t: number) { total.value = t }
  function reset() { page.value = 1; total.value = 0 }

  return { page, pageSize, total, offset, totalPages, hasNext, hasPrev, setPage, setTotal, reset }
}
```

- [ ] **Step 4: 运行测试验证通过**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/composables/usePagination.test.ts`
Expected: 5 tests passed

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/composables/usePagination.ts tests/unit/composables/usePagination.test.ts && git commit -m "feat(content): add usePagination composable with TDD tests"
```

---

## Task 5: 创建 Content Store

**Files:**
- Create: `src/stores/content.ts`
- Create: `tests/unit/stores/content.test.ts`

- [ ] **Step 1: 编写测试**

`tests/unit/stores/content.test.ts`:
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useContentStore } from '@/stores/content'

vi.mock('@/api/article', () => ({
  getArticles: vi.fn().mockResolvedValue({ data: { code: 0, data: { list: [{ id: '1', title: 'Test' }], total: 1, page: 1, pageSize: 10 } } }),
}))
vi.mock('@/api/category', () => ({
  getCategories: vi.fn().mockResolvedValue({ data: { code: 0, data: [{ id: '1', name: 'Tech', slug: 'tech', description: '', parentId: null, articleCount: 5 }] } }),
}))
vi.mock('@/api/tag', () => ({
  getTags: vi.fn().mockResolvedValue({ data: { code: 0, data: [{ id: '1', name: 'Vue', slug: 'vue', articleCount: 3 }] } }),
}))

import { getArticles, getArticle } from '@/api/article'
import { getCategories } from '@/api/category'
import { getTags } from '@/api/tag'

describe('content store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetchArticles sets articles and total', async () => {
    const store = useContentStore()
    await store.fetchArticles({ page: 1, pageSize: 10 })
    expect(store.articles.length).toBe(1)
    expect(store.articlesTotal).toBe(1)
  })

  it('fetchCategories sets categories', async () => {
    const store = useContentStore()
    await store.fetchCategories()
    expect(store.categories.length).toBe(1)
    expect(store.categories[0].name).toBe('Tech')
  })

  it('fetchTags sets tags', async () => {
    const store = useContentStore()
    await store.fetchTags()
    expect(store.tags.length).toBe(1)
    expect(store.tags[0].name).toBe('Vue')
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/content.test.ts`
Expected: FAIL

- [ ] **Step 3: 实现 content store**

`src/stores/content.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Article, Category, Tag } from '@/types/article'
import * as articleApi from '@/api/article'
import * as categoryApi from '@/api/category'
import * as tagApi from '@/api/tag'

export const useContentStore = defineStore('content', () => {
  const articles = ref<Article[]>([])
  const articlesTotal = ref(0)
  const currentArticle = ref<Article | null>(null)
  const categories = ref<Category[]>([])
  const tags = ref<Tag[]>([])
  const loading = ref(false)

  async function fetchArticles(params: { page: number; pageSize: number; category?: string; sort?: string }) {
    loading.value = true
    try {
      const res = await articleApi.getArticles(params)
      articles.value = res.data.data.list
      articlesTotal.value = res.data.data.total
    } finally {
      loading.value = false
    }
  }

  async function fetchArticle(idOrSlug: string) {
    const res = await articleApi.getArticle(idOrSlug)
    currentArticle.value = res.data.data
  }

  async function fetchCategories() {
    const res = await categoryApi.getCategories()
    categories.value = res.data.data
  }

  async function fetchTags() {
    const res = await tagApi.getTags()
    tags.value = res.data.data
  }

  return { articles, articlesTotal, currentArticle, categories, tags, loading, fetchArticles, fetchArticle, fetchCategories, fetchTags }
})
```

- [ ] **Step 4: 运行测试验证通过**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/content.test.ts`
Expected: 3 tests passed

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/stores/content.ts tests/unit/stores/content.test.ts && git commit -m "feat(content): add content store with TDD tests"
```

---

## Task 6: 创建工具函数

**Files:**
- Create: `src/utils/format.ts`
- Create: `src/composables/useUpload.ts`

- [ ] **Step 1: 创建 format 工具**

`src/utils/format.ts`:
```typescript
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export function formatDate(date: string, format = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format)
}

export function formatRelativeTime(date: string): string {
  return dayjs(date).fromNow()
}

export function calcReadingTime(content: string): number {
  const chineseChars = (content.match(/[一-龥]/g) || []).length
  const englishWords = (content.match(/[a-zA-Z]+/g) || []).length
  const minutes = Math.ceil(chineseChars / 500 + englishWords / 200)
  return Math.max(1, minutes)
}

export function formatNumber(num: number): string {
  if (num >= 10000) return `${(num / 10000).toFixed(1)}万`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return String(num)
}
```

- [ ] **Step 2: 创建 useUpload composable**

`src/composables/useUpload.ts`:
```typescript
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/api/request'
import { SUPPORTED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/utils/constants'

export function useUpload() {
  const uploading = ref(false)
  const progress = ref(0)
  const previewUrl = ref('')

  async function upload(file: File): Promise<string> {
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      ElMessage.error('不支持的图片格式')
      throw new Error('Invalid file type')
    }
    if (file.size > MAX_IMAGE_SIZE) {
      ElMessage.error('图片大小不能超过 5MB')
      throw new Error('File too large')
    }

    uploading.value = true
    progress.value = 0
    previewUrl.value = URL.createObjectURL(file)

    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await request.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress(e) {
          if (e.total) progress.value = Math.round((e.loaded / e.total) * 100)
        },
      })
      return (res.data as { data: { url: string } }).data.url
    } finally {
      uploading.value = false
      progress.value = 0
      URL.revokeObjectURL(previewUrl.value)
    }
  }

  return { uploading, progress, previewUrl, upload }
}
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/utils/format.ts src/composables/useUpload.ts && git commit -m "feat(content): add format utilities and useUpload composable"
```

---

## Task 7: 创建公共组件

**Files:**
- Create: `src/components/common/ArticleCard.vue`
- Create: `src/components/common/CategoryTag.vue`
- Create: `src/components/common/RichText.vue`

- [ ] **Step 1: 创建 ArticleCard**

`src/components/common/ArticleCard.vue`:
```vue
<template>
  <el-card class="article-card" shadow="hover" @click="$router.push(`/article/${article.id}`)">
    <div class="card-content">
      <div v-if="article.cover" class="cover">
        <img :src="article.cover" :alt="article.title" loading="lazy" />
      </div>
      <div class="info">
        <h3 class="title">{{ article.title }}</h3>
        <p class="excerpt">{{ article.excerpt }}</p>
        <div class="meta">
          <CategoryTag v-if="categoryName" :name="categoryName" />
          <span class="author">{{ article.authorName }}</span>
          <span class="date">{{ formatDate(article.createdAt) }}</span>
          <span class="views">{{ $t('content.views', { count: formatNumber(article.viewCount) }) }}</span>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import type { Article, Category } from '@/types/article'
import { formatDate, formatNumber } from '@/utils/format'
import CategoryTag from './CategoryTag.vue'

const props = defineProps<{
  article: Article
  categories?: Category[]
}>()

const categoryName = props.categories?.find((c) => c.id === props.article.categoryId)?.name
</script>

<style scoped lang="scss">
.article-card { cursor: pointer; margin-bottom: $spacing-md; }
.card-content { display: flex; gap: $spacing-md; }
.cover { flex-shrink: 0; width: 200px; height: 130px; border-radius: $border-radius; overflow: hidden; img { width: 100%; height: 100%; object-fit: cover; } }
.info { flex: 1; display: flex; flex-direction: column; gap: $spacing-sm; }
.title { font-size: 1.1rem; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.excerpt { color: var(--el-text-color-secondary); font-size: 0.9rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.meta { display: flex; gap: $spacing-sm; align-items: center; flex-wrap: wrap; font-size: 0.8rem; color: var(--el-text-color-secondary); }
@media (max-width: $breakpoint-sm) {
  .card-content { flex-direction: column; }
  .cover { width: 100%; height: 180px; }
}
</style>
```

- [ ] **Step 2: 创建 CategoryTag**

`src/components/common/CategoryTag.vue`:
```vue
<template>
  <el-tag size="small" :type="type" effect="plain" round>{{ name }}</el-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ name: string }>()

const type = computed(() => {
  const colors: Record<string, string> = { '': '', '科技': '', '财经': 'success', '体育': 'warning', '娱乐': 'danger', '生活': 'info' }
  return (colors[props.name] as '' | 'success' | 'warning' | 'danger' | 'info') || ''
})
</script>
```

- [ ] **Step 3: 创建 RichText (Markdown 渲染组件)**

`src/components/common/RichText.vue`:
```vue
<template>
  <div class="markdown-body" v-html="rendered" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import 'highlight.js/styles/github-dark.css'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  highlight(str: string, lang: string) {
    if (lang && hljs.getLanguage(lang)) {
      return `<pre class="hljs"><code>${hljs.highlight(str, { language: lang }).value}</code></pre>`
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`
  },
})

const props = defineProps<{ content: string }>()
const rendered = computed(() => md.render(props.content || ''))
</script>

<style scoped lang="scss">
.markdown-body {
  line-height: 1.8;
  word-break: break-word;

  :deep(h1), :deep(h2), :deep(h3), :deep(h4) {
    margin-top: 1.5em;
    margin-bottom: 0.5em;
  }

  :deep(h1) { font-size: 1.6rem; }
  :deep(h2) { font-size: 1.4rem; border-bottom: 1px solid var(--el-border-color); padding-bottom: 0.3em; }
  :deep(h3) { font-size: 1.2rem; }

  :deep(p) { margin: 0.8em 0; }

  :deep(pre.hljs) {
    border-radius: $border-radius;
    padding: $spacing-md;
    overflow-x: auto;
  }

  :deep(code) {
    font-family: 'Fira Code', 'Source Code Pro', monospace;
    font-size: 0.9em;
  }

  :deep(blockquote) {
    border-left: 4px solid var(--app-primary-color);
    padding: 0.5em 1em;
    margin: 1em 0;
    background: var(--el-fill-color-light);
    border-radius: 0 $border-radius $border-radius 0;
  }

  :deep(img) { max-width: 100%; border-radius: $border-radius; }

  :deep(ul), :deep(ol) { padding-left: 2em; margin: 0.8em 0; }

  :deep(table) { width: 100%; border-collapse: collapse; }
  :deep(th), :deep(td) { border: 1px solid var(--el-border-color); padding: 8px 12px; }
  :deep(th) { background: var(--el-fill-color-light); }
}
</style>
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/common/ArticleCard.vue src/components/common/CategoryTag.vue src/components/common/RichText.vue && git commit -m "feat(content): add ArticleCard, CategoryTag and RichText components"
```

---

## Task 8: 创建 Markdown 编辑器组件

**Files:**
- Create: `src/components/editor/MarkdownEditor.vue`

- [ ] **Step 1: 创建 MarkdownEditor**

`src/components/editor/MarkdownEditor.vue`:
```vue
<template>
  <div class="markdown-editor">
    <div class="toolbar">
      <el-button-group>
        <el-button text @click="insert('**', '**')"><strong>B</strong></el-button>
        <el-button text @click="insert('*', '*')"><em>I</em></el-button>
        <el-button text @click="insert('~~', '~~')"><s>S</s></el-button>
        <el-button text @click="insert('\n## ', '')">H2</el-button>
        <el-button text @click="insert('\n### ', '')">H3</el-button>
        <el-button text @click="insert('\n- ', '')">UL</el-button>
        <el-button text @click="insert('\n1. ', '')">OL</el-button>
        <el-button text @click="insert('\n> ', '')">Q</el-button>
        <el-button text @click="insert('\n```\n', '\n```')">{ }</el-button>
        <el-button text @click="insert('[', '](url)')">Link</el-button>
        <el-button text @click="insert('![](', ')')">Img</el-button>
      </el-button-group>
    </div>
    <div class="editor-body">
      <textarea ref="textareaRef" v-model="content" class="editor-input" placeholder="Write in Markdown..." @input="$emit('update:modelValue', content)" />
      <div class="editor-preview">
        <RichText :content="content" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import RichText from '@/components/common/RichText.vue'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [val: string] }>()

const textareaRef = ref<HTMLTextAreaElement>()
const content = ref(props.modelValue)

watch(() => props.modelValue, (val) => { content.value = val })

function insert(before: string, after: string) {
  const ta = textareaRef.value
  if (!ta) return
  const start = ta.selectionStart
  const end = ta.selectionEnd
  const selected = content.value.substring(start, end)
  const replacement = before + (selected || 'text') + after
  content.value = content.value.substring(0, start) + replacement + content.value.substring(end)
  emit('update:modelValue', content.value)
  ta.focus()
}
</script>

<style scoped lang="scss">
.markdown-editor { display: flex; flex-direction: column; border: 1px solid var(--el-border-color); border-radius: $border-radius; overflow: hidden; }
.toolbar { padding: $spacing-sm; border-bottom: 1px solid var(--el-border-color); background: var(--el-fill-color-light); }
.editor-body { display: flex; flex: 1; min-height: 500px; }
.editor-input {
  flex: 1;
  border: none;
  resize: none;
  padding: $spacing-md;
  font-family: 'Fira Code', monospace;
  font-size: 0.95rem;
  line-height: 1.6;
  outline: none;
  background: var(--el-bg-color);
  color: var(--el-text-color-primary);
}
.editor-preview { flex: 1; padding: $spacing-md; border-left: 1px solid var(--el-border-color); overflow-y: auto; background: var(--el-bg-color); }
@media (max-width: $breakpoint-md) {
  .editor-body { flex-direction: column; }
  .editor-preview { border-left: none; border-top: 1px solid var(--el-border-color); }
}
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/editor/MarkdownEditor.vue && git commit -m "feat(content): add Markdown editor with toolbar and live preview"
```

---

## Task 9: 创建文章列表页

**Files:**
- Create: `src/views/content/ArticleListView.vue`

- [ ] **Step 1: 创建 ArticleListView**

`src/views/content/ArticleListView.vue`:
```vue
<template>
  <div class="article-list-view">
    <div class="list-header">
      <h1>{{ $t('content.allArticles') }}</h1>
      <div class="filters">
        <el-radio-group v-model="sort" size="small" @change="loadArticles">
          <el-radio-button value="latest">{{ $t('content.latest') }}</el-radio-button>
          <el-radio-button value="popular">{{ $t('content.popular') }}</el-radio-button>
        </el-radio-group>
        <el-select v-model="selectedCategory" :placeholder="$t('content.selectCategory')" clearable size="small" @change="loadArticles">
          <el-option v-for="c in contentStore.categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </div>
    </div>
    <el-skeleton v-if="contentStore.loading" :count="3" animated />
    <el-empty v-else-if="contentStore.articles.length === 0" :description="$t('content.noArticles')" />
    <template v-else>
      <ArticleCard v-for="article in contentStore.articles" :key="article.id" :article="article" :categories="contentStore.categories" />
      <el-pagination
        v-model:current-page="pagination.page.value"
        :total="contentStore.articlesTotal"
        :page-size="pagination.pageSize.value"
        layout="prev, pager, next"
        @current-change="loadArticles"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useContentStore } from '@/stores/content'
import { usePagination } from '@/composables/usePagination'
import ArticleCard from '@/components/common/ArticleCard.vue'

const contentStore = useContentStore()
const pagination = usePagination({ pageSize: 10 })
const sort = ref('latest')
const selectedCategory = ref('')

async function loadArticles() {
  await contentStore.fetchArticles({
    page: pagination.page.value,
    pageSize: pagination.pageSize.value,
    category: selectedCategory.value || undefined,
    sort: sort.value,
  })
}

onMounted(async () => {
  await contentStore.fetchCategories()
  await loadArticles()
})
</script>

<style scoped lang="scss">
.article-list-view { max-width: var(--app-content-max-width); margin: 0 auto; }
.list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: $spacing-lg; flex-wrap: wrap; gap: $spacing-sm; }
.filters { display: flex; gap: $spacing-md; align-items: center; }
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/content/ArticleListView.vue && git commit -m "feat(content): add article list page with filters"
```

---

## Task 10: 创建文章详情页

**Files:**
- Create: `src/views/content/ArticleView.vue`

- [ ] **Step 1: 创建 ArticleView**

`src/views/content/ArticleView.vue`:
```vue
<template>
  <div class="article-view">
    <template v-if="contentStore.loading">
      <el-skeleton :rows="15" animated />
    </template>
    <template v-else-if="article">
      <article class="article-detail">
        <h1>{{ article.title }}</h1>
        <div class="article-meta">
          <router-link :to="`/profile/${article.authorName}`" class="author">
            <el-avatar :size="32" :src="article.authorAvatar">{{ article.authorName.charAt(0) }}</el-avatar>
            <span>{{ article.authorName }}</span>
          </router-link>
          <span>{{ $t('content.publishedAt') }}: {{ formatDate(article.createdAt) }}</span>
          <span>{{ $t('content.readingTime', { min: readingTime }) }}</span>
          <span>{{ $t('content.views', { count: article.viewCount }) }}</span>
        </div>
        <div class="tags">
          <el-tag v-for="tag in article.tags" :key="tag.id" size="small" effect="plain" round>{{ tag.name }}</el-tag>
        </div>
        <RichText :content="article.content" class="article-content" />
        <div class="article-nav">
          <div v-if="adjacent.prev" class="nav-item prev" @click="$router.push(`/article/${adjacent.prev.id}`)">
            <span>{{ $t('content.prevArticle') }}</span>
            <p>{{ adjacent.prev.title }}</p>
          </div>
          <div v-if="adjacent.next" class="nav-item next" @click="$router.push(`/article/${adjacent.next.id}`)">
            <span>{{ $t('content.nextArticle') }}</span>
            <p>{{ adjacent.next.title }}</p>
          </div>
        </div>
      </article>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useContentStore } from '@/stores/content'
import { getAdjacentArticles } from '@/api/article'
import { formatDate, calcReadingTime } from '@/utils/format'
import RichText from '@/components/common/RichText.vue'
import type { Article } from '@/types/article'

const route = useRoute()
const contentStore = useContentStore()
const adjacent = ref<{ prev: Article | null; next: Article | null }>({ prev: null, next: null })

const article = computed(() => contentStore.currentArticle)
const readingTime = computed(() => calcReadingTime(article.value?.content || ''))

onMounted(async () => {
  const id = route.params.id as string
  await contentStore.fetchArticle(id)
  try {
    const res = await getAdjacentArticles(id)
    adjacent.value = res.data.data
  } catch { /* ignore */ }
})
</script>

<style scoped lang="scss">
.article-view { max-width: 800px; margin: 0 auto; }
.article-detail h1 { font-size: 2rem; margin-bottom: $spacing-md; }
.article-meta { display: flex; gap: $spacing-lg; align-items: center; color: var(--el-text-color-secondary); font-size: 0.9rem; margin-bottom: $spacing-md; flex-wrap: wrap; .author { display: flex; align-items: center; gap: $spacing-xs; text-decoration: none; color: inherit; &:hover { color: var(--app-primary-color); } } }
.tags { display: flex; gap: $spacing-xs; margin-bottom: $spacing-lg; }
.article-content { margin-bottom: $spacing-xl; }
.article-nav { display: flex; justify-content: space-between; gap: $spacing-md; border-top: 1px solid var(--el-border-color); padding-top: $spacing-lg; }
.nav-item { cursor: pointer; max-width: 45%; span { font-size: 0.85rem; color: var(--el-text-color-secondary); } p { margin-top: 4px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }
.next { text-align: right; }
@media (max-width: $breakpoint-sm) { .article-nav { flex-direction: column; } .nav-item { max-width: 100%; } }
</style>
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/content/ArticleView.vue && git commit -m "feat(content): add article detail page with adjacent navigation"
```

---

## Task 11: 创建文章编辑器页面

**Files:**
- Create: `src/views/editor/ArticleEditor.vue`

- [ ] **Step 1: 创建 ArticleEditor**

`src/views/editor/ArticleEditor.vue`:
```vue
<template>
  <div class="article-editor">
    <h1>{{ isEdit ? $t('content.editor.editArticle') : $t('content.editor.newArticle') }}</h1>
    <el-form :model="form" label-position="top">
      <el-form-item :label="$t('content.editor.title')">
        <el-input v-model="form.title" size="large" :placeholder="$t('content.editor.title')" />
      </el-form-item>
      <div class="editor-row">
        <div class="editor-main">
          <el-form-item :label="$t('content.editor.content')">
            <MarkdownEditor v-model="form.content" />
          </el-form-item>
        </div>
        <div class="editor-sidebar">
          <el-form-item :label="$t('content.editor.category')">
            <el-select v-model="form.categoryId" :placeholder="$t('content.editor.selectCategory')">
              <el-option v-for="c in contentStore.categories" :key="c.id" :label="c.name" :value="c.id" />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('content.editor.addTags')">
            <el-select v-model="form.tags" multiple filterable allow-create :placeholder="$t('content.editor.addTags')">
              <el-option v-for="t in contentStore.tags" :key="t.id" :label="t.name" :value="t.name" />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('content.editor.excerpt')">
            <el-input v-model="form.excerpt" type="textarea" :rows="3" />
          </el-form-item>
          <el-form-item :label="$t('content.editor.coverImage')">
            <ImageUpload v-model="form.cover" />
          </el-form-item>
          <div class="actions">
            <el-button @click="handleDraft" :loading="saving">{{ $t('content.editor.saveDraft') }}</el-button>
            <el-button type="primary" @click="handlePublish" :loading="saving">{{ $t('content.editor.publish') }}</el-button>
          </div>
        </div>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useContentStore } from '@/stores/content'
import { createArticle, updateArticle, getArticle } from '@/api/article'
import MarkdownEditor from '@/components/editor/MarkdownEditor.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const contentStore = useContentStore()
const saving = ref(false)
const isEdit = ref(false)
const articleId = ref('')
let autoSaveTimer: ReturnType<typeof setInterval> | null = null

const form = reactive({
  title: '',
  content: '',
  excerpt: '',
  cover: '',
  categoryId: '',
  tags: [] as string[],
})

function saveDraft() {
  localStorage.setItem('article-draft', JSON.stringify(form))
}

function loadDraft() {
  const draft = localStorage.getItem('article-draft')
  if (draft) Object.assign(form, JSON.parse(draft))
}

async function handleDraft() {
  saving.value = true
  try {
    if (isEdit.value) {
      await updateArticle(articleId.value, { ...form, status: 'draft' })
    } else {
      await createArticle({ ...form, status: 'draft' })
    }
    localStorage.removeItem('article-draft')
    ElMessage.success(t('common.success'))
  } catch { ElMessage.error(t('common.error')) }
  finally { saving.value = false }
}

async function handlePublish() {
  saving.value = true
  try {
    if (isEdit.value) {
      await updateArticle(articleId.value, { ...form, status: 'published' })
    } else {
      const res = await createArticle({ ...form, status: 'published' })
      localStorage.removeItem('article-draft')
      router.push(`/article/${res.data.data.id}`)
      return
    }
    ElMessage.success(t('common.success'))
    router.push('/')
  } catch { ElMessage.error(t('common.error')) }
  finally { saving.value = false }
}

onMounted(async () => {
  await contentStore.fetchCategories()
  await contentStore.fetchTags()
  if (route.params.id) {
    isEdit.value = true
    articleId.value = route.params.id as string
    const res = await getArticle(articleId.value)
    const a = res.data.data
    form.title = a.title
    form.content = a.content
    form.excerpt = a.excerpt
    form.cover = a.cover
    form.categoryId = a.categoryId
    form.tags = a.tags.map((tag) => tag.name)
  } else {
    loadDraft()
  }
  autoSaveTimer = setInterval(saveDraft, 30000)
})

onBeforeUnmount(() => {
  if (autoSaveTimer) clearInterval(autoSaveTimer)
})
</script>

<style scoped lang="scss">
.article-editor { max-width: 1200px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
.editor-row { display: flex; gap: $spacing-lg; }
.editor-main { flex: 1; }
.editor-sidebar { width: 280px; flex-shrink: 0; }
.actions { display: flex; gap: $spacing-sm; margin-top: $spacing-lg; }
@media (max-width: $breakpoint-md) {
  .editor-row { flex-direction: column; }
  .editor-sidebar { width: 100%; }
}
</style>
```

- [ ] **Step 2: 创建 ImageUpload 组件**

`src/components/common/ImageUpload.vue`:
```vue
<template>
  <div class="image-upload">
    <el-upload
      :auto-upload="false"
      :show-file-list="false"
      accept="image/*"
      :on-change="handleFileChange"
      drag
    >
      <img v-if="modelValue" :src="modelValue" class="preview" />
      <div v-else class="upload-placeholder">
        <el-icon :size="32"><Plus /></el-icon>
        <span>{{ $t('content.editor.uploadCover') }}</span>
      </div>
    </el-upload>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { useUpload } from '@/composables/useUpload'
import type { UploadFile } from 'element-plus'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [url: string] }>()
const { upload } = useUpload()

async function handleFileChange(file: UploadFile) {
  if (file.raw) {
    const url = await upload(file.raw)
    emit('update:modelValue', url)
  }
}
</script>

<style scoped lang="scss">
.image-upload { width: 100%; }
.upload-placeholder { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 20px; color: var(--el-text-color-secondary); }
.preview { width: 100%; max-height: 200px; object-fit: cover; border-radius: $border-radius; }
</style>
```

- [ ] **Step 3: 创建内容路由**

`src/router/routes/content.ts`:
```typescript
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/articles',
    name: 'ArticleList',
    component: () => import('@/views/content/ArticleListView.vue'),
    meta: { title: '文章列表' },
  },
  {
    path: '/article/:id',
    name: 'ArticleDetail',
    component: () => import('@/views/content/ArticleView.vue'),
    meta: { title: '文章详情' },
  },
  {
    path: '/categories',
    name: 'CategoryList',
    component: () => import('@/views/content/CategoryListView.vue'),
    meta: { title: '分类' },
  },
  {
    path: '/category/:slug',
    name: 'CategoryDetail',
    component: () => import('@/views/content/CategoryView.vue'),
    meta: { title: '分类详情' },
  },
  {
    path: '/tags',
    name: 'TagList',
    component: () => import('@/views/content/TagListView.vue'),
    meta: { title: '标签' },
  },
  {
    path: '/tag/:slug',
    name: 'TagDetail',
    component: () => import('@/views/content/TagView.vue'),
    meta: { title: '标签详情' },
  },
  {
    path: '/editor/new',
    name: 'ArticleNew',
    component: () => import('@/views/editor/ArticleEditor.vue'),
    meta: { title: '写文章', auth: true },
  },
  {
    path: '/editor/:id/edit',
    name: 'ArticleEdit',
    component: () => import('@/views/editor/ArticleEditor.vue'),
    meta: { title: '编辑文章', auth: true },
  },
]

export default routes
```

- [ ] **Step 4: 在 router/index.ts 中追加**

```typescript
import contentRoutes from './routes/content'
// 在路由数组中追加 contentRoutes
```

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/editor/ src/components/common/ImageUpload.vue src/router/routes/content.ts && git commit -m "feat(content): add article editor with auto-save and content routes"
```

---

## Task 12: 创建分类和标签页面

**Files:**
- Create: `src/views/content/CategoryListView.vue`
- Create: `src/views/content/CategoryView.vue`
- Create: `src/views/content/TagListView.vue`
- Create: `src/views/content/TagView.vue`

- [ ] **Step 1: 创建 CategoryListView**

`src/views/content/CategoryListView.vue`:
```vue
<template>
  <div class="category-list">
    <h1>{{ $t('content.categories') }}</h1>
    <el-empty v-if="contentStore.categories.length === 0" :description="$t('content.noCategories')" />
    <div v-else class="category-grid">
      <el-card v-for="cat in contentStore.categories" :key="cat.id" shadow="hover" class="category-card" @click="$router.push(`/category/${cat.slug}`)">
        <h3>{{ cat.name }}</h3>
        <p>{{ cat.description }}</p>
        <span>{{ cat.articleCount }} {{ $t('content.articles') }}</span>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useContentStore } from '@/stores/content'

const contentStore = useContentStore()
onMounted(() => contentStore.fetchCategories())
</script>

<style scoped lang="scss">
.category-list { max-width: 800px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
.category-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: $spacing-md; }
.category-card { cursor: pointer; text-align: center; h3 { margin-bottom: $spacing-sm; } p { color: var(--el-text-color-secondary); font-size: 0.9rem; margin-bottom: $spacing-xs; } span { font-size: 0.8rem; color: var(--el-text-color-secondary); } }
</style>
```

- [ ] **Step 2: 创建 CategoryView (分类下文章列表)**

`src/views/content/CategoryView.vue`:
```vue
<template>
  <ArticleListView :category-filter="slug" />
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import ArticleListView from './ArticleListView.vue'
const route = useRoute()
const slug = route.params.slug as string
</script>
```

- [ ] **Step 3: 创建 TagListView**

`src/views/content/TagListView.vue`:
```vue
<template>
  <div class="tag-list">
    <h1>{{ $t('content.tags') }}</h1>
    <el-empty v-if="contentStore.tags.length === 0" :description="$t('content.noTags')" />
    <div v-else class="tag-cloud">
      <el-tag
        v-for="tag in sortedTags"
        :key="tag.id"
        :size="tagSize(tag.articleCount)"
        effect="plain"
        round
        class="tag-item"
        @click="$router.push(`/tag/${tag.slug}`)"
      >
        {{ tag.name }} ({{ tag.articleCount }})
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useContentStore } from '@/stores/content'

const contentStore = useContentStore()
onMounted(() => contentStore.fetchTags())

const sortedTags = computed(() => [...contentStore.tags].sort((a, b) => b.articleCount - a.articleCount))

function tagSize(count: number): '' | 'default' | 'large' {
  if (count >= 20) return 'large'
  if (count >= 5) return 'default'
  return ''
}
</script>

<style scoped lang="scss">
.tag-list { max-width: 800px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
.tag-cloud { display: flex; flex-wrap: wrap; gap: $spacing-sm; }
.tag-item { cursor: pointer; }
</style>
```

- [ ] **Step 4: 创建 TagView**

`src/views/content/TagView.vue`:
```vue
<template>
  <div class="tag-view">
    <h1>#{{ tagName }}</h1>
    <ArticleListView :tag-filter="slug" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getTag } from '@/api/tag'
import ArticleListView from './ArticleListView.vue'

const route = useRoute()
const slug = route.params.slug as string
const tagName = ref('')
onMounted(async () => { const res = await getTag(slug); tagName.value = res.data.data.name })
</script>

<style scoped lang="scss">
.tag-view { max-width: 800px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
</style>
```

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/content/CategoryListView.vue src/views/content/CategoryView.vue src/views/content/TagListView.vue src/views/content/TagView.vue && git commit -m "feat(content): add category list, tag cloud and filtered views"
```

---

## 自检

**1. Spec 覆盖:** Markdown 编辑器 ✓ | 文章列表 ✓ | 文章详情 ✓ | 分类 ✓ | 标签 ✓ | 图片上传 ✓

**2. 占位符扫描:** 无 TBD/TODO

**3. 类型一致性:** Article, Category, Tag 在 types/article.ts 统一定义，API/store/views 一致引用
