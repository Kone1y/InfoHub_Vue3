<template>
  <div class="user-card" @click="$router.push(`/profile/${user.username}`)">
    <el-avatar :size="48" :src="user.avatar">{{ user.username.charAt(0) }}</el-avatar>
    <div class="user-info">
      <span class="name">{{ user.username }}</span>
      <span class="bio">{{ user.bio || $t('user.bio') }}</span>
    </div>
    <FollowButton v-if="showFollow" :user-id="user.id" :is-following="user.isFollowing" />
  </div>
</template>

<script setup lang="ts">
import type { FollowUser } from '@/types/user'
import FollowButton from './FollowButton.vue'

defineProps<{ user: FollowUser; showFollow?: boolean }>()
</script>

<style scoped lang="scss">
.user-card { display: flex; align-items: center; gap: $spacing-md; padding: $spacing-md; border-radius: $border-radius; transition: background-color 0.2s; cursor: pointer; &:hover { background-color: var(--el-fill-color-light); } }
.user-info {
  flex: 1; display: flex; flex-direction: column; gap: 2px;
  .name { font-weight: 500; }
  .bio { font-size: 0.85rem; color: var(--el-text-color-secondary); }
}
</style>
