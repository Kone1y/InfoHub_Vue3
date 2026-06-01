<template>
  <div class="media-item" :class="{ selected }">
    <el-checkbox :model-value="selected" @change="$emit('toggleSelect')" class="select-checkbox" />
    <div class="thumbnail" @click="handlePreview">
      <img v-if="file.type === 'image'" :src="file.thumbnailUrl" :alt="file.name" loading="lazy" />
      <div v-else class="file-icon"><el-icon :size="32"><Document /></el-icon></div>
    </div>
    <div class="info"><span class="name" :title="file.name">{{ file.name }}</span><span class="size">{{ formatSize(file.size) }}</span></div>
    <div class="actions">
      <el-button text size="small" :icon="CopyDocument" @click="handleCopyUrl" />
      <el-button text size="small" type="danger" :icon="Delete" @click="handleDelete" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { CopyDocument, Delete, Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import type { MediaFile } from '@/types/media'
import { deleteMediaFile } from '@/api/upload'

const props = defineProps<{ file: MediaFile; selected: boolean }>()
defineEmits<{ toggleSelect: [] }>()
const { t } = useI18n()

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function handleCopyUrl() { navigator.clipboard.writeText(props.file.url); ElMessage.success(t('media.urlCopied')) }
function handlePreview() {}
async function handleDelete() { await ElMessageBox.confirm(t('common.delete')); await deleteMediaFile(props.file.id); ElMessage.success(t('common.success')) }
</script>

<style scoped lang="scss">
.media-item {
  position: relative; border: 2px solid transparent; border-radius: $border-radius;
  overflow: hidden; transition: border-color 0.2s;
  &.selected { border-color: var(--app-primary-color); }
  &:hover .actions { opacity: 1; }
}
.select-checkbox { position: absolute; top: 4px; left: 4px; z-index: 1; }
.thumbnail {
  width: 100%; aspect-ratio: 1; background: var(--el-fill-color-light);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; cursor: pointer;
  img { width: 100%; height: 100%; object-fit: cover; }
}
.file-icon { color: var(--el-text-color-secondary); }
.info {
  padding: 6px 8px;
  .name { display: block; font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .size { font-size: 0.7rem; color: var(--el-text-color-secondary); }
}
.actions { position: absolute; bottom: 40px; right: 4px; opacity: 0; transition: opacity 0.2s; }
</style>
