<template>
  <el-button :type="bookmarked ? 'warning' : 'default'" text size="small" @click="$emit('toggle')">
    <el-icon><component :is="bookmarked ? 'StarFilled' : 'Star'" /></el-icon>
    {{ bookmarked ? $t('interaction.bookmarked') : $t('interaction.bookmark') }}
  </el-button>
</template>

<script setup lang="ts">
defineProps<{ bookmarked: boolean }>()
defineEmits<{ toggle: [] }>()
</script>
