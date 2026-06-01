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
