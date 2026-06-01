<template>
  <el-popover placement="bottom-end" :width="360" trigger="click" @show="onShow">
    <template #reference>
      <el-badge :value="notifStore.unreadCount" :hidden="notifStore.unreadCount === 0" :max="99">
        <el-button :icon="Bell" circle />
      </el-badge>
    </template>
    <div class="notification-panel">
      <div class="panel-header">
        <strong>{{ $t('notification.notifications') }}</strong>
        <el-button v-if="notifStore.unreadCount > 0" text size="small" @click="handleMarkAll">{{ $t('notification.markAllRead') }}</el-button>
      </div>
      <el-empty v-if="notifStore.notifications.length === 0" :description="$t('notification.noNotifications')" :image-size="60" />
      <div v-else class="notif-list">
        <div v-for="n in notifStore.notifications" :key="n.id" class="notif-item" :class="{ unread: !n.isRead }" @click="handleClick(n)">
          <el-avatar :size="36" :src="n.actorAvatar">{{ n.actorName.charAt(0) }}</el-avatar>
          <div class="notif-body"><p class="notif-title">{{ n.title }}</p><p class="notif-content">{{ n.content }}</p><span class="notif-time">{{ formatRelativeTime(n.createdAt) }}</span></div>
        </div>
      </div>
      <div class="panel-footer"><router-link to="/messages">{{ $t('notification.viewAll') }}</router-link></div>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { Bell } from '@element-plus/icons-vue'
import { useNotificationStore } from '@/stores/notification'
import { formatRelativeTime } from '@/utils/format'
import type { Notification } from '@/types/notification'

const notifStore = useNotificationStore()

async function onShow() { await notifStore.fetchNotifications(1, 10) }
async function handleMarkAll() { await notifStore.markAllRead() }
async function handleClick(n: Notification) { if (!n.isRead) await notifStore.markRead(n.id); if (n.targetType === 'article') window.location.href = `/article/${n.targetId}` }
</script>

<style scoped lang="scss">
.notification-panel { max-height: 480px; display: flex; flex-direction: column; }
.panel-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: $spacing-sm; border-bottom: 1px solid var(--el-border-color); }
.notif-list { overflow-y: auto; flex: 1; }
.notif-item {
  display: flex; gap: $spacing-sm; padding: $spacing-sm; cursor: pointer; border-radius: $border-radius;
  &:hover { background: var(--el-fill-color-light); }
  &.unread { background: var(--el-color-primary-light-9); }
}
.notif-body {
  flex: 1; min-width: 0;
  .notif-title { font-weight: 500; font-size: 0.9rem; margin-bottom: 2px; }
  .notif-content { font-size: 0.8rem; color: var(--el-text-color-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .notif-time { font-size: 0.75rem; color: var(--el-text-color-placeholder); }
}
.panel-footer { padding-top: $spacing-sm; border-top: 1px solid var(--el-border-color); text-align: center; a { font-size: 0.85rem; } }
</style>
