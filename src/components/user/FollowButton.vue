<template>
  <el-button :type="isFollowing ? 'default' : 'primary'" :loading="loading" size="small" @click.stop="handleToggle">
    {{ isFollowing ? $t('user.unfollow') : $t('user.follow') }}
  </el-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { followUser, unfollowUser } from '@/api/user'

const props = defineProps<{ userId: string; isFollowing: boolean }>()
const emit = defineEmits<{ 'update:isFollowing': [val: boolean] }>()
const loading = ref(false)

async function handleToggle() {
  loading.value = true
  try {
    if (props.isFollowing) {
      await unfollowUser(props.userId)
      emit('update:isFollowing', false)
    } else {
      await followUser(props.userId)
      emit('update:isFollowing', true)
    }
  } catch {
    ElMessage.error('操作失败')
  } finally {
    loading.value = false
  }
}
</script>
