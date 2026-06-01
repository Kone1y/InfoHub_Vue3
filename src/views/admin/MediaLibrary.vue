<template>
  <div class="media-library">
    <div class="toolbar">
      <el-input v-model="keyword" :placeholder="$t('media.search')" clearable style="width:200px" @clear="loadFiles" @keyup.enter="loadFiles" />
      <el-radio-group v-model="typeFilter" size="small" @change="loadFiles">
        <el-radio-button value="">{{ $t('media.allFiles') }}</el-radio-button>
        <el-radio-button value="image">{{ $t('media.images') }}</el-radio-button>
        <el-radio-button value="document">{{ $t('media.documents') }}</el-radio-button>
      </el-radio-group>
      <div style="flex:1" />
      <el-button v-if="mediaStore.selectedCount > 0" type="danger" size="small" @click="handleBulkDelete">{{ $t('media.deleteSelected') }} ({{ mediaStore.selectedCount }})</el-button>
    </div>
    <MediaUpload />
    <MediaGrid />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useMediaStore } from '@/stores/media'
import MediaGrid from '@/components/media/MediaGrid.vue'
import MediaUpload from '@/components/media/MediaUpload.vue'

const { t } = useI18n()
const mediaStore = useMediaStore()
const keyword = ref('')
const typeFilter = ref('')

async function loadFiles() { await mediaStore.fetchFiles(typeFilter.value || undefined, keyword.value || undefined) }
async function handleBulkDelete() { await ElMessageBox.confirm(`${t('common.delete')} ${mediaStore.selectedCount} 项?`); await mediaStore.deleteSelected(); ElMessage.success(t('common.success')) }
onMounted(loadFiles)
</script>

<style scoped lang="scss">
.media-library { padding: $spacing-md; }
.toolbar { display: flex; gap: $spacing-sm; align-items: center; margin-bottom: $spacing-md; flex-wrap: wrap; }
</style>
