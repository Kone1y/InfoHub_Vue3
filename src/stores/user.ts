import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserProfile, FavoriteArticle, HistoryItem } from '@/types/user'
import * as userApi from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile | null>(null)
  const favorites = ref<FavoriteArticle[]>([])
  const favoritesTotal = ref(0)
  const history = ref<HistoryItem[]>([])
  const historyTotal = ref(0)

  async function fetchProfile(username: string) {
    const res = await userApi.getUserProfile(username)
    profile.value = res.data.data
  }

  async function fetchFavorites(page: number, pageSize: number) {
    const res = await userApi.getFavorites(page, pageSize)
    favorites.value = res.data.data.list
    favoritesTotal.value = res.data.data.total
  }

  async function fetchHistory(page: number, pageSize: number) {
    const res = await userApi.getHistory(page, pageSize)
    history.value = res.data.data.list
    historyTotal.value = res.data.data.total
  }

  return { profile, favorites, favoritesTotal, history, historyTotal, fetchProfile, fetchFavorites, fetchHistory }
})
