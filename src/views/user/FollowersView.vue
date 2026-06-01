<template>
  <div class="followers-view">
    <h1>{{ isFollowers ? $t('user.followers') : $t('user.following') }} - {{ username }}</h1>
    <el-skeleton v-if="loading" :count="5" animated />
    <el-empty v-else-if="users.length === 0" :description="isFollowers ? $t('user.noFollowers') : $t('user.noFollowing')" />
    <template v-else>
      <div class="user-list"><UserCard v-for="u in users" :key="u.id" :user="u" show-follow /></div>
      <el-pagination v-model:current-page="page" :total="total" :page-size="pageSize" layout="prev, pager, next" @current-change="loadData" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import type { FollowUser } from '@/types/user'
import { getFollowers, getFollowing } from '@/api/user'
import UserCard from '@/components/user/UserCard.vue'

const route = useRoute()
const loading = ref(true)
const users = ref<FollowUser[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 20

const username = computed(() => route.params.username as string)
const isFollowers = computed(() => route.name === 'UserFollowers')

async function loadData() {
  loading.value = true
  try {
    const res = isFollowers.value ? await getFollowers(username.value, page.value, pageSize) : await getFollowing(username.value, page.value, pageSize)
    users.value = res.data.data.list
    total.value = res.data.data.total
  } finally { loading.value = false }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.followers-view { max-width: 600px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
.user-list { display: flex; flex-direction: column; gap: $spacing-xs; }
</style>
