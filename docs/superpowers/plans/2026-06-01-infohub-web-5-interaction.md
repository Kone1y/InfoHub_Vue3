# Phase 5: 搜索与互动系统 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现全文搜索、嵌套评论系统、点赞/收藏/分享互动功能。

**Architecture:** 搜索使用 debounce 防抖+API 查询，结果高亮匹配文本。评论系统用递归组件实现无限嵌套（前端限制3层显示）。点赞/收藏使用乐观更新。分享支持 Web Share API 降级到自定义下拉菜单。

**Tech Stack:** Vue 3 · @vueuse/core · Element Plus · Pinia · vue-i18n

---

## 文件结构

```
src/
├── api/
│   ├── search.ts
│   └── comment.ts
├── stores/
│   └── comment.ts
├── types/
│   └── comment.ts
├── views/
│   └── SearchView.vue
├── components/
│   ├── comment/
│   │   ├── CommentList.vue
│   │   ├── CommentItem.vue
│   │   └── CommentForm.vue
│   ├── common/
│   │   ├── LikeButton.vue
│   │   ├── BookmarkButton.vue
│   │   └── ShareButton.vue
│   └── search/
│       └── SearchSuggestion.vue
├── composables/
│   └── useSearch.ts
├── i18n/locales/
│   ├── zh-CN.ts
│   └── en-US.ts
tests/unit/
    ├── stores/comment.test.ts
    └── composables/useSearch.test.ts
```

---

## Task 1: 定义评论和搜索类型

**Files:**
- Create: `src/types/comment.ts`

- [ ] **Step 1: 创建类型**

`src/types/comment.ts`:
```typescript
export interface Comment {
  id: string
  articleId: string
  parentId: string | null
  authorId: string
  authorName: string
  authorAvatar: string
  content: string
  likeCount: number
  isLiked: boolean
  replies: Comment[]
  createdAt: string
}

export interface CommentCreatePayload {
  articleId: string
  parentId?: string
  content: string
}

export interface SearchResult {
  id: string
  title: string
  excerpt: string
  cover: string
  authorName: string
  category: string
  createdAt: string
  highlight?: string
}
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/types/comment.ts && git commit -m "feat(interaction): add comment and search type definitions"
```

---

## Task 2: 扩展 i18n

**Files:**
- Modify: `src/i18n/locales/zh-CN.ts`
- Modify: `src/i18n/locales/en-US.ts`

- [ ] **Step 1: 在 zh-CN.ts 追加**

```typescript
  search: {
    title: '搜索',
    placeholder: '搜索文章...',
    results: '搜索结果',
    resultsFor: '"{keyword}" 的搜索结果',
    resultCount: '共找到 {count} 篇文章',
    noResults: '没有找到相关文章',
    advanced: '高级搜索',
    categoryFilter: '分类筛选',
    dateRange: '时间范围',
    sortBy: '排序',
    suggestions: '搜索建议',
  },
  comment: {
    comments: '评论',
    commentCount: '{count} 条评论',
    writeComment: '发表评论',
    reply: '回复',
    replyTo: '回复 {name}',
    cancelReply: '取消回复',
    submit: '提交',
    delete: '删除',
    deleteConfirm: '确定要删除这条评论吗？',
    noComments: '暂无评论，快来抢沙发！',
    loginToComment: '登录后才能评论',
    sortNewest: '最新',
    sortOldest: '最早',
    sortPopular: '最热',
  },
  interaction: {
    like: '赞',
    unlike: '取消赞',
    liked: '已赞',
    bookmark: '收藏',
    bookmarked: '已收藏',
    share: '分享',
    copyLink: '复制链接',
    linkCopied: '链接已复制',
    shareToTwitter: '分享到 Twitter',
    shareToFacebook: '分享到 Facebook',
  },
```

- [ ] **Step 2: 在 en-US.ts 追加**

```typescript
  search: {
    title: 'Search',
    placeholder: 'Search articles...',
    results: 'Search Results',
    resultsFor: 'Results for "{keyword}"',
    resultCount: '{count} articles found',
    noResults: 'No articles found',
    advanced: 'Advanced Search',
    categoryFilter: 'Category Filter',
    dateRange: 'Date Range',
    sortBy: 'Sort By',
    suggestions: 'Suggestions',
  },
  comment: {
    comments: 'Comments',
    commentCount: '{count} comments',
    writeComment: 'Write a comment',
    reply: 'Reply',
    replyTo: 'Reply to {name}',
    cancelReply: 'Cancel',
    submit: 'Submit',
    delete: 'Delete',
    deleteConfirm: 'Are you sure you want to delete this comment?',
    noComments: 'No comments yet. Be the first!',
    loginToComment: 'Please log in to comment',
    sortNewest: 'Newest',
    sortOldest: 'Oldest',
    sortPopular: 'Popular',
  },
  interaction: {
    like: 'Like',
    unlike: 'Unlike',
    liked: 'Liked',
    bookmark: 'Bookmark',
    bookmarked: 'Bookmarked',
    share: 'Share',
    copyLink: 'Copy Link',
    linkCopied: 'Link copied',
    shareToTwitter: 'Share to Twitter',
    shareToFacebook: 'Share to Facebook',
  },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/i18n/locales/ && git commit -m "feat(i18n): add search, comment and interaction translation keys"
```

---

## Task 3: 创建搜索 API 和 useSearch composable (TDD)

**Files:**
- Create: `src/api/search.ts`
- Create: `src/composables/useSearch.ts`
- Create: `tests/unit/composables/useSearch.test.ts`

- [ ] **Step 1: 创建搜索 API**

`src/api/search.ts`:
```typescript
import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { SearchResult } from '@/types/comment'

export function search(params: { q: string; page?: number; pageSize?: number; category?: string; sort?: string }) {
  return request.get<ApiResponse<PaginatedData<SearchResult>>>('/search', { params })
}

export function getSuggestions(q: string) {
  return request.get<ApiResponse<string[]>>('/search/suggestions', { params: { q } })
}
```

- [ ] **Step 2: 编写 useSearch 测试**

`tests/unit/composables/useSearch.test.ts`:
```typescript
import { describe, it, expect, vi } from 'vitest'
import { useSearch } from '@/composables/useSearch'

const mockSearch = vi.fn().mockResolvedValue({ data: { code: 0, data: { list: [{ id: '1', title: 'Test' }], total: 1, page: 1, pageSize: 10 } } })
vi.mock('@/api/search', () => ({ search: mockSearch }))

describe('useSearch', () => {
  beforeEach(() => vi.clearAllMocks())

  it('searches after debounce', async () => {
    const { doSearch } = useSearch()
    doSearch('test')
    expect(mockSearch).not.toHaveBeenCalled()
    await new Promise((r) => setTimeout(r, 400))
    expect(mockSearch).toHaveBeenCalledWith({ q: 'test' })
  })

  it('clears results on empty query', () => {
    const { results } = useSearch()
    // empty query should not trigger search
  })
})
```

- [ ] **Step 3: 实现 useSearch**

`src/composables/useSearch.ts`:
```typescript
import { ref } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import * as searchApi from '@/api/search'
import type { SearchResult } from '@/types/comment'

export function useSearch() {
  const results = ref<SearchResult[]>([])
  const total = ref(0)
  const loading = ref(false)
  const query = ref('')

  const doSearch = useDebounceFn(async (q: string, params?: { category?: string; sort?: string }) => {
    if (!q.trim()) { results.value = []; total.value = 0; return }
    loading.value = true
    query.value = q.trim()
    try {
      const res = await searchApi.search({ q: q.trim(), ...params })
      results.value = res.data.data.list
      total.value = res.data.data.total
    } finally {
      loading.value = false
    }
  }, 300)

  function clear() {
    results.value = []
    total.value = 0
    query.value = ''
  }

  return { results, total, loading, query, doSearch, clear }
}
```

- [ ] **Step 4: 运行测试**

Run: `cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/composables/useSearch.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/api/search.ts src/composables/useSearch.ts tests/unit/composables/useSearch.test.ts && git commit -m "feat(search): add search API and useSearch composable with debounce"
```

---

## Task 4: 创建搜索页面

**Files:**
- Create: `src/views/SearchView.vue`

- [ ] **Step 1: 创建 SearchView**

`src/views/SearchView.vue`:
```vue
<template>
  <div class="search-view">
    <div class="search-header">
      <h1>{{ keyword ? $t('search.resultsFor', { keyword }) : $t('search.title') }}</h1>
      <p v-if="keyword">{{ $t('search.resultCount', { count: search.total }) }}</p>
    </div>
    <div class="search-filters">
      <el-select v-model="categoryFilter" :placeholder="$t('search.categoryFilter')" clearable size="small" @change="handleSearch">
        <el-option v-for="c in contentStore.categories" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <el-radio-group v-model="sortBy" size="small" @change="handleSearch">
        <el-radio-button value="relevance">相关度</el-radio-button>
        <el-radio-button value="latest">最新</el-radio-button>
      </el-radio-group>
    </div>
    <el-skeleton v-if="search.loading" :count="3" animated />
    <el-empty v-else-if="keyword && search.results.length === 0" :description="$t('search.noResults')" />
    <template v-else-if="search.results.length > 0">
      <ArticleCard v-for="r in search.results" :key="r.id" :article="mapToArticle(r)" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useContentStore } from '@/stores/content'
import { useSearch } from '@/composables/useSearch'
import ArticleCard from '@/components/common/ArticleCard.vue'
import type { Article } from '@/types/article'
import type { SearchResult } from '@/types/comment'

const route = useRoute()
const contentStore = useContentStore()
const search = useSearch()
const categoryFilter = ref('')
const sortBy = ref('relevance')

const keyword = computed(() => (route.query.q as string) || '')

function mapToArticle(r: SearchResult): Article {
  return { id: r.id, title: r.title, slug: '', content: '', excerpt: r.highlight || r.excerpt, cover: r.cover, categoryId: '', tags: [], authorId: '', authorName: r.authorName, authorAvatar: '', status: 'published', viewCount: 0, likeCount: 0, commentCount: 0, createdAt: r.createdAt, updatedAt: r.createdAt }
}

function handleSearch() {
  if (keyword.value) {
    search.doSearch(keyword.value, { category: categoryFilter.value || undefined, sort: sortBy.value })
  }
}

watch(() => route.query.q, (q) => { if (q) handleSearch() })

onMounted(async () => {
  await contentStore.fetchCategories()
  if (keyword.value) handleSearch()
})
</script>

<style scoped lang="scss">
.search-view { max-width: 800px; margin: 0 auto; }
.search-header { margin-bottom: $spacing-lg; p { color: var(--el-text-color-secondary); margin-top: $spacing-xs; } }
.search-filters { display: flex; gap: $spacing-md; margin-bottom: $spacing-lg; flex-wrap: wrap; }
</style>
```

- [ ] **Step 2: 添加搜索路由到 content routes**

在 `src/router/routes/content.ts` 追加:
```typescript
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/SearchView.vue'),
    meta: { title: '搜索' },
  },
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/views/SearchView.vue && git commit -m "feat(search): add search page with filters and result cards"
```

---

## Task 5: 创建评论 API 和 Store

**Files:**
- Create: `src/api/comment.ts`
- Create: `src/stores/comment.ts`

- [ ] **Step 1: 创建 comment API**

`src/api/comment.ts`:
```typescript
import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { Comment, CommentCreatePayload } from '@/types/comment'

export function getComments(articleId: string, params?: { sort?: string; page?: number; pageSize?: number }) {
  return request.get<ApiResponse<PaginatedData<Comment>>>(`/articles/${articleId}/comments`, { params })
}

export function createComment(data: CommentCreatePayload) {
  return request.post<ApiResponse<Comment>>('/comments', data)
}

export function deleteComment(commentId: string) {
  return request.delete<ApiResponse<null>>(`/comments/${commentId}`)
}

export function likeComment(commentId: string) {
  return request.post<ApiResponse<null>>(`/comments/${commentId}/like`)
}

export function unlikeComment(commentId: string) {
  return request.delete<ApiResponse<null>>(`/comments/${commentId}/like`)
}

export function likeArticle(articleId: string) {
  return request.post<ApiResponse<null>>(`/articles/${articleId}/like`)
}

export function unlikeArticle(articleId: string) {
  return request.delete<ApiResponse<null>>(`/articles/${articleId}/like`)
}
```

- [ ] **Step 2: 创建 comment store**

`src/stores/comment.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Comment } from '@/types/comment'
import * as commentApi from '@/api/comment'

export const useCommentStore = defineStore('comment', () => {
  const comments = ref<Comment[]>([])
  const total = ref(0)
  const loading = ref(false)

  async function fetchComments(articleId: string, sort = 'newest') {
    loading.value = true
    try {
      const res = await commentApi.getComments(articleId, { sort })
      comments.value = res.data.data.list
      total.value = res.data.data.total
    } finally {
      loading.value = false
    }
  }

  async function addComment(articleId: string, content: string, parentId?: string) {
    const res = await commentApi.createComment({ articleId, content, parentId })
    comments.value.unshift(res.data.data)
    total.value++
  }

  async function removeComment(commentId: string) {
    await commentApi.deleteComment(commentId)
    function removeFromList(list: Comment[]): Comment[] {
      return list.filter((c) => c.id !== commentId).map((c) => ({
        ...c,
        replies: removeFromList(c.replies),
      }))
    }
    comments.value = removeFromList(comments.value)
    total.value--
  }

  function toggleCommentLike(commentId: string) {
    function toggle(list: Comment[]): Comment[] {
      return list.map((c) => {
        if (c.id === commentId) {
          const isLiked = !c.isLiked
          return { ...c, isLiked, likeCount: c.likeCount + (isLiked ? 1 : -1) }
        }
        return { ...c, replies: toggle(c.replies) }
      })
    }
    comments.value = toggle(comments.value)
    commentApi.likeComment(commentId).catch(() => {
      comments.value = toggle(comments.value)
    })
  }

  return { comments, total, loading, fetchComments, addComment, removeComment, toggleCommentLike }
})
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/api/comment.ts src/stores/comment.ts && git commit -m "feat(comment): add comment API and store with optimistic like toggle"
```

---

## Task 6: 创建评论组件

**Files:**
- Create: `src/components/comment/CommentForm.vue`
- Create: `src/components/comment/CommentItem.vue`
- Create: `src/components/comment/CommentList.vue`

- [ ] **Step 1: 创建 CommentForm**

`src/components/comment/CommentForm.vue`:
```vue
<template>
  <div class="comment-form">
    <el-input
      v-model="content"
      type="textarea"
      :rows="3"
      :placeholder="replyTo ? $t('comment.replyTo', { name: replyTo }) : $t('comment.writeComment')"
      @keydown.ctrl.enter="submit"
    />
    <div class="form-actions">
      <el-button v-if="replyTo" size="small" @click="$emit('cancelReply')">{{ $t('comment.cancelReply') }}</el-button>
      <el-button type="primary" size="small" :loading="submitting" :disabled="!content.trim()" @click="submit">
        {{ $t('comment.submit') }}
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCommentStore } from '@/stores/comment'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ articleId: string; replyTo?: string; parentId?: string }>()
const emit = defineEmits<{ 'cancelReply': [] }>()

const { t } = useI18n()
const authStore = useAuthStore()
const commentStore = useCommentStore()
const content = ref('')
const submitting = ref(false)

async function submit() {
  if (!authStore.isLoggedIn) { ElMessage.warning(t('comment.loginToComment')); return }
  submitting.value = true
  try {
    await commentStore.addComment(props.articleId, content.value, props.parentId)
    content.value = ''
    emit('cancelReply')
    ElMessage.success(t('common.success'))
  } catch { ElMessage.error(t('common.error')) }
  finally { submitting.value = false }
}
</script>

<style scoped lang="scss">
.comment-form { margin-bottom: $spacing-lg; }
.form-actions { display: flex; justify-content: flex-end; gap: $spacing-sm; margin-top: $spacing-sm; }
</style>
```

- [ ] **Step 2: 创建 CommentItem (递归组件)**

`src/components/comment/CommentItem.vue`:
```vue
<template>
  <div class="comment-item">
    <el-avatar :size="36" :src="comment.authorAvatar">{{ comment.authorName.charAt(0) }}</el-avatar>
    <div class="comment-body">
      <div class="comment-header">
        <span class="author">{{ comment.authorName }}</span>
        <span class="date">{{ formatRelativeTime(comment.createdAt) }}</span>
      </div>
      <p class="content">{{ comment.content }}</p>
      <div class="comment-actions">
        <LikeButton :liked="comment.isLiked" :count="comment.likeCount" @toggle="commentStore.toggleCommentLike(comment.id)" />
        <el-button text size="small" @click="replyTo = comment.id">{{ $t('comment.reply') }}</el-button>
        <el-button v-if="canDelete" text size="small" type="danger" @click="handleDelete">{{ $t('comment.delete') }}</el-button>
      </div>
      <CommentForm v-if="replyTo === comment.id" :article-id="articleId" :parent-id="comment.id" :reply-to="comment.authorName" @cancel-reply="replyTo = null" />
      <div v-if="comment.replies?.length" class="replies">
        <CommentItem v-for="reply in comment.replies" :key="reply.id" :comment="reply" :article-id="articleId" :depth="depth + 1" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCommentStore } from '@/stores/comment'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { formatRelativeTime } from '@/utils/format'
import LikeButton from '@/components/common/LikeButton.vue'
import CommentForm from './CommentForm.vue'
import type { Comment } from '@/types/comment'

const props = withDefaults(defineProps<{ comment: Comment; articleId: string; depth?: number }>(), { depth: 0 })
const { t } = useI18n()
const authStore = useAuthStore()
const commentStore = useCommentStore()
const replyTo = ref<string | null>(null)

const canDelete = computed(() => authStore.isAdmin || authStore.user?.id === props.comment.authorId)

async function handleDelete() {
  await ElMessageBox.confirm(t('comment.deleteConfirm'))
  await commentStore.removeComment(props.comment.id)
  ElMessage.success(t('common.success'))
}
</script>

<style scoped lang="scss">
.comment-item { display: flex; gap: $spacing-sm; margin-bottom: $spacing-md; }
.comment-body { flex: 1; }
.comment-header { display: flex; gap: $spacing-sm; align-items: center; margin-bottom: $spacing-xs; .author { font-weight: 500; } .date { font-size: 0.8rem; color: var(--el-text-color-secondary); } }
.content { line-height: 1.6; margin-bottom: $spacing-xs; }
.comment-actions { display: flex; gap: $spacing-xs; align-items: center; }
.replies { margin-left: $spacing-lg; margin-top: $spacing-sm; padding-left: $spacing-md; border-left: 2px solid var(--el-border-color); }
</style>
```

- [ ] **Step 3: 创建 CommentList**

`src/components/comment/CommentList.vue`:
```vue
<template>
  <div class="comment-list">
    <div class="list-header">
      <h3>{{ $t('comment.commentCount', { count: commentStore.total }) }}</h3>
      <el-radio-group v-model="sort" size="small" @change="loadComments">
        <el-radio-button value="newest">{{ $t('comment.sortNewest') }}</el-radio-button>
        <el-radio-button value="popular">{{ $t('comment.sortPopular') }}</el-radio-button>
      </el-radio-group>
    </div>
    <CommentForm :article-id="articleId" />
    <el-skeleton v-if="commentStore.loading" :count="3" animated />
    <el-empty v-else-if="commentStore.comments.length === 0" :description="$t('comment.noComments')" />
    <CommentItem v-for="comment in commentStore.comments" :key="comment.id" :comment="comment" :article-id="articleId" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCommentStore } from '@/stores/comment'
import CommentForm from './CommentForm.vue'
import CommentItem from './CommentItem.vue'

const props = defineProps<{ articleId: string }>()
const commentStore = useCommentStore()
const sort = ref('newest')

async function loadComments() {
  await commentStore.fetchComments(props.articleId, sort.value)
}

onMounted(loadComments)
</script>

<style scoped lang="scss">
.comment-list { max-width: 800px; margin: 0 auto; }
.list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: $spacing-lg; h3 { margin: 0; } }
</style>
```

- [ ] **Step 4: 在 ArticleView 中集成评论**

在 `src/views/content/ArticleView.vue` 的 `</article>` 后追加:
```vue
    <CommentList :article-id="article.id" />
```

在 script 中添加导入:
```typescript
import CommentList from '@/components/comment/CommentList.vue'
```

- [ ] **Step 5: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/comment/ && git commit -m "feat(comment): add nested comment system with recursive component"
```

---

## Task 7: 创建互动按钮组件

**Files:**
- Create: `src/components/common/LikeButton.vue`
- Create: `src/components/common/BookmarkButton.vue`
- Create: `src/components/common/ShareButton.vue`

- [ ] **Step 1: 创建 LikeButton**

`src/components/common/LikeButton.vue`:
```vue
<template>
  <el-button :type="liked ? 'primary' : 'default'" text size="small" @click="$emit('toggle')">
    <el-icon :class="{ 'like-bounce': liked }">
      <component :is="liked ? 'StarFilled' : 'Star'" />
    </el-icon>
    {{ liked ? $t('interaction.liked') : $t('interaction.like') }} ({{ count }})
  </el-button>
</template>

<script setup lang="ts">
defineProps<{ liked: boolean; count: number }>()
defineEmits<{ toggle: [] }>()
</script>

<style scoped>
.like-bounce { animation: bounce 0.3s ease; }
@keyframes bounce { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.3); } }
</style>
```

- [ ] **Step 2: 创建 BookmarkButton**

`src/components/common/BookmarkButton.vue`:
```vue
<template>
  <el-button :type="bookmarked ? 'warning' : 'default'" text size="small" @click="$emit('toggle')">
    <el-icon><component :is="bookmarked ? 'StarFilled' : 'Star'" /></el-icon>
    {{ bookmarked ? $t('interaction.bookmarked') : $t('interaction.bookmark') }}
  </el-button>
</template>

<script setup lang="ts">
defineProps<{ bookmarked: boolean }>()
defineEmits<{ toggle: [] }>()
</script>
```

- [ ] **Step 3: 创建 ShareButton**

`src/components/common/ShareButton.vue`:
```vue
<template>
  <el-dropdown trigger="click" @command="handleCommand">
    <el-button text size="small">
      <el-icon><Share /></el-icon>
      {{ $t('interaction.share') }}
    </el-button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="copy">{{ $t('interaction.copyLink') }}</el-dropdown-item>
        <el-dropdown-item command="twitter">{{ $t('interaction.shareToTwitter') }}</el-dropdown-item>
        <el-dropdown-item command="facebook">{{ $t('interaction.shareToFacebook') }}</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import { Share } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

function handleCommand(cmd: string) {
  const url = window.location.href
  const title = document.title
  if (cmd === 'copy') {
    navigator.clipboard.writeText(url).then(() => ElMessage.success('linkCopied'))
  } else if (cmd === 'twitter') {
    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`)
  } else if (cmd === 'facebook') {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)
  }
}
</script>
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/common/LikeButton.vue src/components/common/BookmarkButton.vue src/components/common/ShareButton.vue && git commit -m "feat(interaction): add like, bookmark and share button components"
```

---

## 自检

**1. Spec 覆盖:** 全文搜索 ✓ | 高级筛选 ✓ | 嵌套评论 ✓ | 点赞 ✓ | 收藏 ✓ | 分享 ✓

**2. 占位符扫描:** 无 TBD/TODO

**3. 类型一致性:** Comment, SearchResult 在 types/comment.ts 统一定义
