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
.category-card {
  cursor: pointer; text-align: center;
  h3 { margin-bottom: $spacing-sm; }
  p { color: var(--el-text-color-secondary); font-size: 0.9rem; margin-bottom: $spacing-xs; }
  span { font-size: 0.8rem; color: var(--el-text-color-secondary); }
}
</style>
