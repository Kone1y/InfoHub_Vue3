<template>
  <div class="image-upload">
    <el-upload
      :auto-upload="false"
      :show-file-list="false"
      accept="image/*"
      :on-change="handleFileChange"
      drag
    >
      <img v-if="modelValue" :src="modelValue" class="preview" />
      <div v-else class="upload-placeholder">
        <el-icon :size="32"><Plus /></el-icon>
        <span>{{ $t('content.editor.uploadCover') }}</span>
      </div>
    </el-upload>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { useUpload } from '@/composables/useUpload'
import type { UploadFile } from 'element-plus'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [url: string] }>()
const { upload } = useUpload()

async function handleFileChange(file: UploadFile) {
  if (file.raw) {
    const url = await upload(file.raw)
    emit('update:modelValue', url)
  }
}
</script>

<style scoped lang="scss">
.image-upload { width: 100%; }
.upload-placeholder { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 20px; color: var(--el-text-color-secondary); }
.preview { width: 100%; max-height: 200px; object-fit: cover; border-radius: $border-radius; }
</style>
