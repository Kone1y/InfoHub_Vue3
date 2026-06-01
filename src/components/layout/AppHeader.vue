<template>
  <el-header class="app-header">
    <div class="header-container">
      <div class="header-left">
        <router-link to="/" class="logo">
          <strong>InfoHub</strong>
        </router-link>
        <el-menu mode="horizontal" :default-active="currentRoute" :ellipsis="false" class="nav-menu">
          <el-menu-item index="/">{{ $t('nav.home') }}</el-menu-item>
          <el-menu-item index="/articles">{{ $t('content.articles') }}</el-menu-item>
          <el-menu-item index="/categories">{{ $t('nav.category') }}</el-menu-item>
          <el-menu-item index="/tags">{{ $t('nav.tag') }}</el-menu-item>
        </el-menu>
      </div>

      <div class="header-right">
        <el-input
          v-model="searchQuery"
          :placeholder="$t('common.search')"
          class="search-input"
          :prefix-icon="Search"
          clearable
          @keyup.enter="handleSearch"
        />
        <el-dropdown trigger="click" @command="handleLangCommand">
          <el-button :icon="Language" circle />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="zh-CN">中文</el-dropdown-item>
              <el-dropdown-item command="en-US">English</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button :icon="themeStore.mode === 'dark' ? 'Sunny' : 'Moon'" circle @click="themeStore.toggleTheme" />
        <router-link to="/login">
          <el-button type="primary" size="small">{{ $t('nav.login') }}</el-button>
        </router-link>
        <el-button class="mobile-menu-btn" :icon="Menu" circle @click="appStore.toggleSidebar" />
      </div>
    </div>
  </el-header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Search, Language, Menu } from '@element-plus/icons-vue'
import { useThemeStore } from '@/stores/theme'
import { useAppStore } from '@/stores/app'

const router = useRouter()
const route = useRoute()
const { locale } = useI18n()
const themeStore = useThemeStore()
const appStore = useAppStore()

const searchQuery = ref('')
const currentRoute = computed(() => route.path)

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push({ path: '/search', query: { q: searchQuery.value.trim() } })
  }
}

function handleLangCommand(lang: string) {
  locale.value = lang
  appStore.setLocale(lang as 'zh-CN' | 'en-US')
}
</script>

<style scoped lang="scss">
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color);
  height: var(--app-header-height) !important;
  padding: 0;
}

.header-container {
  max-width: var(--app-content-max-width);
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 $spacing-md;
}

.header-left {
  display: flex;
  align-items: center;
  gap: $spacing-lg;

  .logo {
    font-size: 1.4rem;
    color: var(--app-primary-color);
    text-decoration: none;

    &:hover { text-decoration: none; }
  }

  .nav-menu { border-bottom: none; }
}

.header-right {
  display: flex;
  align-items: center;
  gap: $spacing-sm;

  .search-input { width: 220px; }
}

.mobile-menu-btn { display: none; }

@media (max-width: $breakpoint-md) {
  .search-input { display: none; }
  .nav-menu { display: none; }
  .mobile-menu-btn { display: inline-flex; }
}
</style>
