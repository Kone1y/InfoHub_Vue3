<template>
  <div class="messages-view">
    <div class="header">
      <h1>{{ $t('notification.messages') }}</h1>
      <el-button v-if="notifStore.unreadCount > 0" text @click="handleMarkAll">{{ $t('notification.markAllRead') }}</el-button>
    </div>
    <el-skeleton v-if="loading" :count="5" animated />
    <el-empty v-else-if="notifStore.notifications.length === 0" :description="$t('notification.noNotifications')" />
    <template v-else>
      <div v-for="n in notifStore.notifications" :key="n.id" class="notif-item" :class="{ unread: !n.isRead }" @click="handleClick(n)">
        <el-avatar :size="40" :src="n.actorAvatar">{{ n.actorName.charAt(0) }}</el-avatar>
        <div class="notif-body"><p>{{ n.title }}</p><p class="content">{{ n.content }}</p><span class="time">{{ formatRelativeTime(n.createdAt) }}</span></div>
        <el-tag v-if="!n.isRead" size="small" type="primary" round>New</el-tag>
      </div>
      <el-pagination v-model:current-page="page" :total="100" :page-size="10" layout="prev, pager, next" @current-change="loadNotifications" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notification'
import { formatRelativeTime } from '@/utils/format'
import type { Notification } from '@/types/notification'

const notifStore = useNotificationStore()
const loading = ref(true)
const page = ref(1)

async function loadNotifications() { loading.value = true; try { await notifStore.fetchNotifications(page.value, 10) } finally { loading.value = false } }
async function handleClick(n: Notification) { if (!n.isRead) await notifStore.markRead(n.id) }
async function handleMarkAll() { await notifStore.markAllRead() }
onMounted(loadNotifications)
</script>

<style scoped lang="scss">
.messages-view { max-width: 800px; margin: 0 auto; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: $spacing-lg; h1 { margin: 0; } }
.notif-item {
  display: flex; align-items: flex-start; gap: $spacing-md; padding: $spacing-md;
  border-bottom: 1px solid var(--el-border-color-lighter); cursor: pointer;
  &.unread { background: var(--el-color-primary-light-9); }
  &:hover { background: var(--el-fill-color-light); }
}
.notif-body {
  flex: 1;
  p { margin-bottom: 4px; }
  .content { color: var(--el-text-color-secondary); font-size: 0.9rem; }
  .time { font-size: 0.8rem; color: var(--el-text-color-placeholder); }
}
</style>
