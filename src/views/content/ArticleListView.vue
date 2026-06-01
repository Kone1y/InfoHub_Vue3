<template>
  <div class="article-list-view">
    <div class="list-header">
      <h1>{{ $t('content.allArticles') }}</h1>
      <div class="filters">
        <el-radio-group v-model="sort" size="small" @change="loadArticles">
          <el-radio-button value="latest">{{ $t('content.latest') }}</el-radio-button>
          <el-radio-button value="popular">{{ $t('content.popular') }}</el-radio-button>
        </el-radio-group>
        <el-select v-model="selectedCategory" :placeholder="$t('content.editor.selectCategory')" clearable size="small" @change="loadArticles">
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

const props = defineProps<{
  categoryFilter?: string
  tagFilter?: string
}>()

const contentStore = useContentStore()
const pagination = usePagination({ pageSize: 10 })
const sort = ref('latest')
const selectedCategory = ref(props.categoryFilter || '')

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
