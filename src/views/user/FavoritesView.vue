<template>
  <div class="favorites-view">
    <h1>{{ $t('user.favorites') }}</h1>
    <el-skeleton v-if="loading" :count="3" animated />
    <el-empty v-else-if="userStore.favorites.length === 0" :description="$t('user.noFavorites')" />
    <template v-else>
      <div class="article-list">
        <el-card v-for="item in userStore.favorites" :key="item.id" class="article-item" shadow="hover" @click="$router.push(`/article/${item.articleId}`)">
          <div class="article-content"><h3>{{ item.title }}</h3><p>{{ item.excerpt }}</p><span class="meta">{{ item.authorName }} · {{ formatDate(item.createdAt) }}</span></div>
        </el-card>
      </div>
      <el-pagination v-model:current-page="page" :total="userStore.favoritesTotal" :page-size="pageSize" layout="prev, pager, next" @current-change="loadFavorites" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { formatDate } from '@/utils/format'

const userStore = useUserStore()
const loading = ref(true)
const page = ref(1)
const pageSize = 10

async function loadFavorites() {
  loading.value = true
  try { await userStore.fetchFavorites(page.value, pageSize) }
  finally { loading.value = false }
}

onMounted(loadFavorites)
</script>

<style scoped lang="scss">
.favorites-view { max-width: 800px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
.article-list { display: flex; flex-direction: column; gap: $spacing-sm; }
.article-item {
  cursor: pointer;
  .article-content {
    h3 { margin-bottom: 4px; }
    p { color: var(--el-text-color-secondary); font-size: 0.9rem; margin-bottom: 4px; }
    .meta { font-size: 0.8rem; color: var(--el-text-color-secondary); }
  }
}
</style>
