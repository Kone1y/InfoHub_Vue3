<template>
  <div class="mobile-nav">
    <el-menu mode="horizontal" :default-active="currentRoute" class="mobile-menu">
      <el-menu-item index="/">
        <el-icon><HomeFilled /></el-icon>
      </el-menu-item>
      <el-menu-item index="/categories">
        <el-icon><Grid /></el-icon>
      </el-menu-item>
      <el-menu-item index="/search">
        <el-icon><Search /></el-icon>
      </el-menu-item>
      <el-menu-item index="/login">
        <el-icon><User /></el-icon>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { HomeFilled, Grid, Search, User } from '@element-plus/icons-vue'

const route = useRoute()
const currentRoute = computed(() => route.path)
</script>

<style scoped lang="scss">
.mobile-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background-color: var(--el-bg-color);
  border-top: 1px solid var(--el-border-color);

  .mobile-menu {
    width: 100%;
    display: flex;
    justify-content: space-around;
    border-bottom: none;
  }
}

@media (max-width: $breakpoint-md) {
  .mobile-nav { display: block; }
}
</style>
