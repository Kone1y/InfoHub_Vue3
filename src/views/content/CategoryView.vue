<template>
  <ArticleListView :category-filter="slug" />
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import ArticleListView from './ArticleListView.vue'
const route = useRoute()
const slug = route.params.slug as string
</script>
