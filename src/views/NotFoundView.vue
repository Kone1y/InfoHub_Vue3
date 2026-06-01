<template>
  <div class="not-found">
    <h1>404</h1>
    <p>{{ $t('notFound.description') }}</p>
    <el-button type="primary" @click="$router.push('/')">{{ $t('notFound.backHome') }}</el-button>
  </div>
</template>

<style scoped lang="scss">
.not-found {
  text-align: center;
  padding: 120px 0;

  h1 { font-size: 6rem; color: var(--el-text-color-secondary); margin-bottom: 16px; }
  p { margin-bottom: 24px; }
}
</style>
