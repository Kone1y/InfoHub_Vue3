import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Notification } from '@/types/notification'
import * as notifApi from '@/api/notification'

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref<Notification[]>([])
  const unreadCount = ref(0)

  async function fetchUnreadCount() { const res = await notifApi.getUnreadCount(); unreadCount.value = res.data.data.count }
  async function fetchNotifications(page = 1, pageSize = 10) { const res = await notifApi.getNotifications({ page, pageSize }); notifications.value = res.data.data.list }
  async function markRead(id: string) { await notifApi.markAsRead(id); const n = notifications.value.find((n) => n.id === id); if (n) n.isRead = true; unreadCount.value = Math.max(0, unreadCount.value - 1) }
  async function markAllRead() { await notifApi.markAllAsRead(); notifications.value.forEach((n) => { n.isRead = true }); unreadCount.value = 0 }

  return { notifications, unreadCount, fetchUnreadCount, fetchNotifications, markRead, markAllRead }
})
