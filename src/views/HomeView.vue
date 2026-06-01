<template>
  <div class="home-view">
    <h1>{{ $t('home.title') }}</h1>
    <p>{{ $t('home.subtitle') }}</p>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.home-view {
  text-align: center;
  padding: 80px 0;

  h1 { font-size: 2.5rem; margin-bottom: 12px; }
  p { color: var(--el-text-color-secondary); font-size: 1.1rem; }
}
</style>
