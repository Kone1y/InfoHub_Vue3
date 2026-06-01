<template>
  <div class="profile-view">
    <div v-if="loading" v-loading="true" class="loading-placeholder" />
    <template v-else-if="profile">
      <div class="profile-header">
        <UserAvatar :src="profile.avatar" :name="profile.username" :size="96" :editable="isOwn" @update:src="handleAvatarUpdate" />
        <div class="profile-info">
          <h1>{{ profile.username }}</h1>
          <p v-if="profile.bio" class="bio">{{ profile.bio }}</p>
          <div class="meta"><span>{{ $t('user.joinDate') }}: {{ formatDate(profile.createdAt) }}</span></div>
          <div class="stats">
            <router-link :to="`/profile/${username}/following`">{{ $t('user.followingCount', { count: profile.followingCount }) }}</router-link>
            <router-link :to="`/profile/${username}/followers`">{{ $t('user.followerCount', { count: profile.followerCount }) }}</router-link>
            <span>{{ $t('user.articleCount', { count: profile.articleCount }) }}</span>
          </div>
          <FollowButton v-if="!isOwn" :user-id="profile.id" :is-following="false" />
          <el-button v-else type="primary" @click="$router.push('/settings')">{{ $t('user.settings') }}</el-button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { formatDate as formatDateStr } from '@/utils/format'
import UserAvatar from '@/components/user/UserAvatar.vue'
import FollowButton from '@/components/user/FollowButton.vue'

const route = useRoute()
const authStore = useAuthStore()
const userStore = useUserStore()
const loading = ref(true)

const username = computed(() => route.params.username as string)
const isOwn = computed(() => username.value === authStore.user?.username)
const profile = computed(() => userStore.profile)

function formatDate(date: string) { return formatDateStr(date) }

function handleAvatarUpdate(_url: string) { ElMessage.success('头像更新成功') }

onMounted(async () => {
  loading.value = true
  try { await userStore.fetchProfile(username.value) }
  finally { loading.value = false }
})
</script>

<style scoped lang="scss">
.profile-view { max-width: 800px; margin: 0 auto; }
.loading-placeholder { min-height: 300px; }
.profile-header { display: flex; gap: $spacing-lg; padding: $spacing-xl 0; flex-wrap: wrap; }
.profile-info { flex: 1; display: flex; flex-direction: column; gap: $spacing-sm;
  h1 { font-size: 1.6rem; }
  .bio { color: var(--el-text-color-secondary); }
  .meta { font-size: 0.85rem; color: var(--el-text-color-secondary); }
  .stats { display: flex; gap: $spacing-lg;
    a { color: var(--app-primary-color); font-size: 0.9rem; }
  }
}
</style>
