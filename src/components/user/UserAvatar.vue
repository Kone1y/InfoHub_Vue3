<template>
  <div class="user-avatar" @click="editable && inputRef?.click()">
    <el-avatar :size="size" :src="src || undefined">
      {{ fallbackText }}
    </el-avatar>
    <div v-if="editable" class="avatar-overlay">
      <el-icon><Camera /></el-icon>
    </div>
    <input ref="inputRef" type="file" accept="image/*" hidden @change="handleUpload" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Camera } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { uploadAvatar } from '@/api/user'

const props = withDefaults(defineProps<{
  src?: string
  name?: string
  size?: number
  editable?: boolean
}>(), {
  size: 80,
  editable: false,
})

const emit = defineEmits<{ 'update:src': [url: string] }>()
const inputRef = ref<HTMLInputElement>()

const fallbackText = computed(() => props.name?.charAt(0)?.toUpperCase() || '?')

async function handleUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    const res = await uploadAvatar(file)
    emit('update:src', res.data.data.url)
    ElMessage.success('头像更新成功')
  } catch {
    ElMessage.error('上传失败')
  }
}
</script>

<style scoped lang="scss">
.user-avatar { position: relative; display: inline-block; cursor: default; &:has(.avatar-overlay) { cursor: pointer; } }
.avatar-overlay { position: absolute; inset: 0; border-radius: 50%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; color: #fff; }
.user-avatar:hover .avatar-overlay { opacity: 1; }
</style>
