<template>
  <el-card class="stat-card" shadow="hover">
    <div class="stat-icon" :style="{ backgroundColor: color + '20', color }"><el-icon :size="24"><component :is="icon" /></el-icon></div>
    <div class="stat-info">
      <span class="value">{{ formattedValue }}</span>
      <span class="label">{{ label }}</span>
      <span v-if="trend !== undefined" class="trend" :class="trend >= 0 ? 'up' : 'down'">{{ trend >= 0 ? '+' : '' }}{{ trend }}%</span>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatNumber } from '@/utils/format'

const props = defineProps<{ icon: string; label: string; value: number; color: string; trend?: number }>()
const formattedValue = computed(() => formatNumber(props.value))
</script>

<style scoped lang="scss">
.stat-card { display: flex; align-items: center; gap: $spacing-md; }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
.stat-info {
  display: flex; flex-direction: column; gap: 2px;
  .value { font-size: 1.4rem; font-weight: 600; }
  .label { font-size: 0.85rem; color: var(--el-text-color-secondary); }
}
.trend { font-size: 0.8rem; font-weight: 500; &.up { color: var(--el-color-success); } &.down { color: var(--el-color-danger); } }
</style>
