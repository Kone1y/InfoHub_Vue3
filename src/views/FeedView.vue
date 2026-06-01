<template>
  <div />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { getArticles } from '@/api/article'
import dayjs from 'dayjs'

onMounted(async () => {
  const baseUrl = window.location.origin
  const res = await getArticles({ page: 1, pageSize: 20 })
  const articles = res.data.data.list
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n  <title>InfoHub</title>\n  <link>${baseUrl}</link>\n  <description>InfoHub 综合资讯平台 - 最新文章</description>\n  <language>zh-CN</language>\n  <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />\n${articles.map((a) => `  <item>\n    <title><![CDATA[${a.title}]]></title>\n    <link>${baseUrl}/article/${a.id}</link>\n    <description><![CDATA[${a.excerpt}]]></description>\n    <author>${a.authorName}</author>\n    <pubDate>${dayjs(a.createdAt).format('ddd, DD MMM YYYY HH:mm:ss ZZ')}</pubDate>\n    <guid isPermaLink="true">${baseUrl}/article/${a.id}</guid>\n  </item>`).join('\n')}\n</channel>\n</rss>`
  const blob = new Blob([xml], { type: 'application/rss+xml' })
  window.location.href = URL.createObjectURL(blob)
})
</script>
