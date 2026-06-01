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
.article-meta {
  display: flex; gap: $spacing-lg; align-items: center; color: var(--el-text-color-secondary);
  font-size: 0.9rem; margin-bottom: $spacing-md; flex-wrap: wrap;
  .author {
    display: flex; align-items: center; gap: $spacing-xs; text-decoration: none; color: inherit;
    &:hover { color: var(--app-primary-color); }
  }
}
.tags { display: flex; gap: $spacing-xs; margin-bottom: $spacing-lg; }
.article-content { margin-bottom: $spacing-xl; }
.article-nav { display: flex; justify-content: space-between; gap: $spacing-md; border-top: 1px solid var(--el-border-color); padding-top: $spacing-lg; }
.nav-item {
  cursor: pointer; max-width: 45%;
  span { font-size: 0.85rem; color: var(--el-text-color-secondary); }
  p { margin-top: 4px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
}
.next { text-align: right; }
@media (max-width: $breakpoint-sm) { .article-nav { flex-direction: column; } .nav-item { max-width: 100%; } }
</style>
