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
import { computed } from 'vue'
import type { Article, Category } from '@/types/article'
import { formatDate, formatNumber } from '@/utils/format'
import CategoryTag from './CategoryTag.vue'

const props = defineProps<{
  article: Article
  categories?: Category[]
}>()

const categoryName = computed(() =>
  props.categories?.find((c) => c.id === props.article.categoryId)?.name,
)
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
