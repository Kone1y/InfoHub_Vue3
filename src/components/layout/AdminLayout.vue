<template>
  <el-container class="admin-layout">
    <el-aside :width="appStore.sidebarCollapsed ? '64px' : '220px'" class="admin-sidebar">
      <div class="sidebar-logo">
        <strong>InfoHub</strong>
        <span>Admin</span>
      </div>
      <el-menu
        :default-active="currentRoute"
        :collapse="appStore.sidebarCollapsed"
        background-color="#141414"
        text-color="#CFD3DC"
        active-text-color="#409EFF"
        @select="handleSelect"
      >
        <el-menu-item index="/admin">
          <el-icon><DataAnalysis /></el-icon>
          <template #title>Dashboard</template>
        </el-menu-item>
        <el-menu-item index="/admin/articles">
          <el-icon><Document /></el-icon>
          <template #title>文章管理</template>
        </el-menu-item>
        <el-menu-item index="/admin/users">
          <el-icon><User /></el-icon>
          <template #title>用户管理</template>
        </el-menu-item>
        <el-menu-item index="/admin/comments">
          <el-icon><ChatDotRound /></el-icon>
          <template #title>评论管理</template>
        </el-menu-item>
        <el-menu-item index="/admin/settings">
          <el-icon><Setting /></el-icon>
          <template #title>系统配置</template>
        </el-menu-item>
        <el-menu-item index="/admin/analytics">
          <el-icon><TrendCharts /></el-icon>
          <template #title>数据分析</template>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="admin-header">
        <el-button :icon="Fold" text @click="appStore.toggleSidebar" />
        <el-button text @click="$router.push('/')">返回前台</el-button>
      </el-header>
      <el-main class="admin-main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Fold, DataAnalysis, Document, User, ChatDotRound, Setting, TrendCharts } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

const currentRoute = computed(() => route.path)

function handleSelect(index: string) {
  router.push(index)
}
</script>

<style scoped lang="scss">
.admin-layout { min-height: 100vh; }

.admin-sidebar {
  background-color: #1d1e1f;
  transition: width 0.3s ease;
  overflow: hidden;

  .sidebar-logo {
    height: var(--app-header-height);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #fff;
    font-size: 1.2rem;
    border-bottom: 1px solid #4C4D4F;
  }
}

.admin-header {
  background-color: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color);
  display: flex;
  align-items: center;
}

.admin-main { background-color: var(--el-bg-color-page); }
</style>
