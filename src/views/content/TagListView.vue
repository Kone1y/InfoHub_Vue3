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
