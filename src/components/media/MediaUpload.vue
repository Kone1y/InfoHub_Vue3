<template>
  <el-upload drag multiple :auto-upload="false" :show-file-list="false" accept="image/*,.pdf,.doc,.docx" :on-change="handleFileChange">
    <div class="upload-area"><el-icon :size="40"><UploadFilled /></el-icon><p>{{ $t('media.uploadHint') }}</p></div>
  </el-upload>
  <div v-for="item in uploads" :key="item.file.name" class="upload-item">
    <span>{{ item.file.name }}</span>
    <el-progress :percentage="item.progress" :status="item.status === 'success' ? 'success' : item.status === 'error' ? 'exception' : undefined" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { UploadFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { UploadFile } from 'element-plus'
import type { UploadProgress } from '@/types/media'
import { uploadFile } from '@/api/upload'
import { useMediaStore } from '@/stores/media'

const mediaStore = useMediaStore()
const uploads = ref<UploadProgress[]>([])

async function handleFileChange(file: UploadFile) {
  if (!file.raw) return
  const item: UploadProgress = { file: file.raw, progress: 0, status: 'uploading' }
  uploads.value.push(item)
  try {
    await uploadFile(file.raw, (percent) => { item.progress = percent })
    item.status = 'success'
    ElMessage.success('上传成功')
    await mediaStore.fetchFiles()
  } catch { item.status = 'error'; ElMessage.error('上传失败') }
}
</script>

<style scoped lang="scss">
.upload-area { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 40px; color: var(--el-text-color-secondary); }
.upload-item { display: flex; align-items: center; gap: 12px; padding: 8px; margin-top: 8px; span { min-width: 120px; font-size: 0.85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } }
</style>
