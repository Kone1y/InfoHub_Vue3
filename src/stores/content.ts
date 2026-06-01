import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Article, Category, Tag } from '@/types/article'
import * as articleApi from '@/api/article'
import * as categoryApi from '@/api/category'
import * as tagApi from '@/api/tag'

export const useContentStore = defineStore('content', () => {
  const articles = ref<Article[]>([])
  const articlesTotal = ref(0)
  const currentArticle = ref<Article | null>(null)
  const categories = ref<Category[]>([])
  const tags = ref<Tag[]>([])
  const loading = ref(false)

  async function fetchArticles(params: { page: number; pageSize: number; category?: string; sort?: string }) {
    loading.value = true
    try {
      const res = await articleApi.getArticles(params)
      articles.value = res.data.data.list
      articlesTotal.value = res.data.data.total
    } finally {
      loading.value = false
    }
  }

  async function fetchArticle(idOrSlug: string) {
    const res = await articleApi.getArticle(idOrSlug)
    currentArticle.value = res.data.data
  }

  async function fetchCategories() {
    const res = await categoryApi.getCategories()
    categories.value = res.data.data
  }

  async function fetchTags() {
    const res = await tagApi.getTags()
    tags.value = res.data.data
  }

  return { articles, articlesTotal, currentArticle, categories, tags, loading, fetchArticles, fetchArticle, fetchCategories, fetchTags }
})
