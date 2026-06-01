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

function handleSearch() { if (keyword.value) search.doSearch(keyword.value, { category: categoryFilter.value || undefined, sort: sortBy.value }) }
watch(() => route.query.q, (q) => { if (q) handleSearch() })
onMounted(async () => { await contentStore.fetchCategories(); if (keyword.value) handleSearch() })
</script>

<style scoped lang="scss">
.search-view { max-width: 800px; margin: 0 auto; }
.search-header { margin-bottom: $spacing-lg; p { color: var(--el-text-color-secondary); margin-top: $spacing-xs; } }
.search-filters { display: flex; gap: $spacing-md; margin-bottom: $spacing-lg; flex-wrap: wrap; }
</style>
