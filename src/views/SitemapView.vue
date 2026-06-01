<template>
  <div />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { getArticles } from '@/api/article'
import { getCategories } from '@/api/category'

onMounted(async () => {
  const baseUrl = window.location.origin
  const [articlesRes, categoriesRes] = await Promise.all([getArticles({ page: 1, pageSize: 100 }), getCategories()])
  const urls: string[] = [`${baseUrl}/`, `${baseUrl}/articles`, `${baseUrl}/categories`, `${baseUrl}/tags`]
  for (const c of categoriesRes.data.data) urls.push(`${baseUrl}/category/${c.slug}`)
  for (const a of articlesRes.data.data.list) urls.push(`${baseUrl}/article/${a.id}`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>`
  const blob = new Blob([xml], { type: 'application/xml' })
  window.location.href = URL.createObjectURL(blob)
})
</script>
