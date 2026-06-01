<template>
  <el-tag size="small" :type="type" effect="plain" round>{{ name }}</el-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ name: string }>()

const type = computed(() => {
  const colors: Record<string, string> = {
    '科技': '', '财经': 'success', '体育': 'warning', '娱乐': 'danger', '生活': 'info',
    'Tech': '', 'Finance': 'success', 'Sports': 'warning', 'Entertainment': 'danger', 'Life': 'info',
  }
  return (colors[props.name] as '' | 'success' | 'warning' | 'danger' | 'info') || ''
})
</script>
