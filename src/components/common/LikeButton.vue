<template>
  <el-button :type="liked ? 'primary' : 'default'" text size="small" @click="$emit('toggle')">
    <el-icon :class="{ 'like-bounce': liked }"><component :is="liked ? 'StarFilled' : 'Star'" /></el-icon>
    {{ liked ? $t('interaction.liked') : $t('interaction.like') }} ({{ count }})
  </el-button>
</template>

<script setup lang="ts">
defineProps<{ liked: boolean; count: number }>()
defineEmits<{ toggle: [] }>()
</script>

<style scoped>
.like-bounce { animation: bounce 0.3s ease; }
@keyframes bounce { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.3); } }
</style>
