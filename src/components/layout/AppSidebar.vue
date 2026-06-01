<template>
  <transition name="slide-right">
    <div v-if="appStore.sidebarCollapsed" class="sidebar-overlay" @click="appStore.toggleSidebar" />
  </transition>
  <transition name="slide-right">
    <el-aside v-if="appStore.sidebarCollapsed" class="app-sidebar" width="240px">
      <el-menu :default-active="currentRoute" @select="handleSelect">
        <el-menu-item index="/">{{ $t('nav.home') }}</el-menu-item>
        <el-menu-item index="/articles">{{ $t('content.articles') }}</el-menu-item>
        <el-menu-item index="/categories">{{ $t('nav.category') }}</el-menu-item>
        <el-menu-item index="/tags">{{ $t('nav.tag') }}</el-menu-item>
        <el-menu-item index="/search">{{ $t('nav.search') }}</el-menu-item>
        <el-menu-item index="/login">{{ $t('nav.login') }}</el-menu-item>
      </el-menu>
    </el-aside>
  </transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

const currentRoute = computed(() => route.path)

function handleSelect(index: string) {
  router.push(index)
  appStore.toggleSidebar()
}
</script>

<style scoped lang="scss">
.sidebar-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 99;
}

.app-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
  background-color: var(--el-bg-color);
  border-right: 1px solid var(--el-border-color);
  overflow-y: auto;
}
</style>
