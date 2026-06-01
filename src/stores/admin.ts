import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DashboardStats, SiteSettings } from '@/api/admin'
import * as adminApi from '@/api/admin'

export const useAdminStore = defineStore('admin', () => {
  const stats = ref<DashboardStats>({ totalArticles: 0, totalUsers: 0, totalComments: 0, todayViews: 0 })
  const settings = ref<SiteSettings>({ siteName: 'InfoHub', siteDescription: '', siteLogo: '', paginationSize: 10, autoApprove: false, maxCommentDepth: 3, smtpHost: '', smtpPort: 587, smtpUser: '', smtpPass: '' })
  const loading = ref(false)

  async function fetchStats() { const res = await adminApi.getDashboardStats(); stats.value = res.data.data }
  async function fetchSettings() { const res = await adminApi.getSiteSettings(); settings.value = res.data.data }
  async function saveSettings(data: Partial<SiteSettings>) { const res = await adminApi.updateSiteSettings(data); settings.value = { ...settings.value, ...res.data.data } }

  return { stats, settings, loading, fetchStats, fetchSettings, saveSettings }
})
