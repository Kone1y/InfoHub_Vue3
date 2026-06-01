<template>
  <el-footer class="app-footer">
    <div class="footer-container">
      <div class="footer-links">
        <router-link to="/about">{{ $t('footer.about') }}</router-link>
        <router-link to="/privacy">{{ $t('footer.privacy') }}</router-link>
        <router-link to="/terms">{{ $t('footer.terms') }}</router-link>
      </div>
      <p>{{ $t('footer.copyright', { year: new Date().getFullYear() }) }}</p>
    </div>
  </el-footer>
</template>

<style scoped lang="scss">
.app-footer {
  background-color: var(--el-bg-color);
  border-top: 1px solid var(--el-border-color);
  padding: 20px 0 !important;
}

.footer-container {
  max-width: var(--app-content-max-width);
  margin: 0 auto;
  text-align: center;
  padding: 0 $spacing-md;
  color: var(--el-text-color-secondary);
  font-size: 0.85rem;

  .footer-links {
    display: flex;
    justify-content: center;
    gap: $spacing-lg;
    margin-bottom: 12px;

    a { color: var(--el-text-color-secondary); &:hover { color: var(--app-primary-color); } }
  }
}
</style>
