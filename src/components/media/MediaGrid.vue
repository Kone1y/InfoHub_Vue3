<template>
  <div class="media-grid" v-loading="mediaStore.loading">
    <el-empty v-if="mediaStore.files.length === 0" :description="$t('media.noFiles')" />
    <div v-else class="grid">
      <MediaItem v-for="file in mediaStore.files" :key="file.id" :file="file" :selected="mediaStore.selectedIds.has(file.id)" @toggle-select="mediaStore.toggleSelect(file.id)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMediaStore } from '@/stores/media'
import MediaItem from './MediaItem.vue'

const mediaStore = useMediaStore()
</script>

<style scoped lang="scss">
.media-grid { min-height: 200px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: $spacing-sm; }
</style>
