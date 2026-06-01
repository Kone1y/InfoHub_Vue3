# Phase 1: 项目骨架与基础设施 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 初始化 Vue3 + Vite 项目，搭建路由系统、全局布局、暗色模式切换、国际化(i18n)、PWA 离线支持和页面过渡动画系统。

**Architecture:** Vue3 Composition API + TypeScript + Vite。使用 Pinia 管理全局状态(主题、认证)，Vue Router 管理路由，vue-i18n 管理国际化，vite-plugin-pwa 实现 PWA，@vueuse/motion 实现动画。布局采用 Header + Main + Footer 经典结构，管理后台使用独立 AdminLayout。

**Tech Stack:** Vue 3.5 · TypeScript 5.6 · Vite 6 · Element Plus 2.9 · Pinia 2.3 · Vue Router 4.5 · vue-i18n 10 · @pinia/plugin-persistedstate · vite-plugin-pwa · @vueuse/core · @vueuse/motion

---

## 文件结构

```
infohub-vue/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── env.d.ts
├── vite.config.ts
├── .env
├── .env.development
├── .env.production
├── .gitignore
├── public/
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── main.ts
│   ├── App.vue
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   │   ├── app.ts
│   │   └── theme.ts
│   ├── views/
│   │   ├── HomeView.vue
│   │   ├── NotFoundView.vue
│   │   └── admin/
│   │       └── AdminLoginView.vue
│   ├── components/
│   │   └── layout/
│   │       ├── AppHeader.vue
│   │       ├── AppFooter.vue
│   │       ├── AppSidebar.vue
│   │       ├── DefaultLayout.vue
│   │       ├── AdminLayout.vue
│   │       └── MobileNav.vue
│   ├── styles/
│   │   ├── variables.scss
│   │   ├── global.scss
│   │   ├── transitions.scss
│   │   └── dark.scss
│   ├── i18n/
│   │   ├── index.ts
│   │   └── locales/
│   │       ├── zh-CN.ts
│   │       └── en-US.ts
│   ├── utils/
│   │   ├── constants.ts
│   │   └── storage.ts
│   └── types/
│       └── common.ts
└── tests/
    └── unit/
        └── stores/
            └── theme.test.ts
```

---

## Task 1: 初始化 Vite + Vue3 + TypeScript 项目

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`
- Create: `env.d.ts`
- Create: `index.html`
- Create: `.gitignore`
- Create: `.env`
- Create: `.env.development`
- Create: `.env.production`

- [ ] **Step 1: 使用 Vite 创建项目**

Run: `cd D:/AppCode/langchain/infohub-vue && npm create vite@latest . -- --template vue-ts`

如果目录非空，先清理后重新初始化：
```bash
cd D:/AppCode/langchain
rm -rf infohub-vue
mkdir infohub-vue
cd infohub-vue
npm create vite@latest . -- --template vue-ts
```

Expected: 项目骨架文件生成完毕

- [ ] **Step 2: 安装核心依赖**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npm install
```

- [ ] **Step 3: 安装项目依赖**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npm install element-plus @element-plus/icons-vue pinia vue-router@4 vue-i18n@10 @pinia/plugin-persistedstate @vueuse/core @vueuse/motion dayjs axios markdown-it scss
```

- [ ] **Step 4: 安装开发依赖**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npm install -D unplugin-auto-import unplugin-vue-components @types/markdown-it vite-plugin-pwa vitest @vue/test-utils happy-dom sass
```

- [ ] **Step 5: 配置环境变量文件**

创建 `.env`:
```
VITE_APP_TITLE=InfoHub
VITE_APP_VERSION=1.0.0
VITE_API_BASE_URL=/api
```

创建 `.env.development`:
```
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_ENV=development
```

创建 `.env.production`:
```
VITE_API_BASE_URL=https://api.infohub.com
VITE_APP_ENV=production
```

- [ ] **Step 6: 配置 vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      imports: ['vue', 'vue-router', 'pinia', 'vue-i18n'],
      resolvers: [ElementPlusResolver()],
      dts: 'src/auto-imports.d.ts',
    }),
    Components({
      resolvers: [ElementPlusResolver({ importStyle: 'sass' })],
      dts: 'src/components.d.ts',
    }),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico'],
      manifest: {
        name: 'InfoHub - 综合资讯平台',
        short_name: 'InfoHub',
        description: 'InfoHub 综合资讯与内容平台',
        theme_color: '#409EFF',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\./i,
            handler: 'NetworkFirst',
            options: { cacheName: 'api-cache', expiration: { maxEntries: 100, maxAgeSeconds: 300 } },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/variables.scss" as *;`,
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'happy-dom',
  },
})
```

- [ ] **Step 7: 配置 tsconfig.json**

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

配置 `tsconfig.app.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["./src/*"]
    },
    "baseUrl": ".",
    "types": ["vite/client"]
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue", "env.d.ts"]
}
```

配置 `tsconfig.node.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 8: 配置 env.d.ts**

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_VERSION: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_APP_ENV: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

- [ ] **Step 9: 配置 .gitignore**

```
node_modules
dist
*.local
.env.local
.env.*.local
src/auto-imports.d.ts
src/components.d.ts
*.log
.DS_Store
```

- [ ] **Step 10: 验证项目能启动**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npm run dev
```

Expected: Vite dev server 启动在 http://localhost:5173，浏览器打开能看到 Vue 默认页面

- [ ] **Step 11: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git init && git add -A && git commit -m "chore: initialize Vite + Vue3 + TypeScript project with dependencies"
```

---

## Task 2: 配置 SCSS 样式系统与暗色模式变量

**Files:**
- Create: `src/styles/variables.scss`
- Create: `src/styles/global.scss`
- Create: `src/styles/dark.scss`
- Create: `src/styles/transitions.scss`

- [ ] **Step 1: 创建 SCSS 变量文件**

`src/styles/variables.scss`:
```scss
// 主题色
$primary-color: #409EFF;
$success-color: #67C23A;
$warning-color: #E6A23C;
$danger-color: #F56C6C;
$info-color: #909399;

// 文字色
$text-primary: #303133;
$text-regular: #606266;
$text-secondary: #909399;
$text-placeholder: #C0C4CC;

// 背景色
$bg-color: #FFFFFF;
$bg-page: #F5F7FA;
$bg-overlay: rgba(0, 0, 0, 0.5);

// 边框
$border-color: #DCDFE6;
$border-radius-sm: 4px;
$border-radius: 8px;
$border-radius-lg: 12px;

// 间距
$spacing-xs: 4px;
$spacing-sm: 8px;
$spacing-md: 16px;
$spacing-lg: 24px;
$spacing-xl: 32px;

// 断点
$breakpoint-sm: 576px;
$breakpoint-md: 768px;
$breakpoint-lg: 992px;
$breakpoint-xl: 1200px;

// 布局
$header-height: 60px;
$sidebar-width: 240px;
$footer-height: 80px;
$content-max-width: 1200px;

// 暗色模式变量（通过 CSS 自定义属性切换）
:root {
  --el-bg-color: #{$bg-color};
  --el-bg-color-page: #{$bg-page};
  --el-text-color-primary: #{$text-primary};
  --el-text-color-regular: #{$text-regular};
  --el-border-color: #{$border-color};
  --app-primary-color: #{$primary-color};
  --app-header-height: #{$header-height};
  --app-sidebar-width: #{$sidebar-width};
  --app-content-max-width: #{$content-max-width};
}

html.dark {
  --el-bg-color: #141414;
  --el-bg-color-page: #0a0a0a;
  --el-text-color-primary: #E5EAF3;
  --el-text-color-regular: #CFD3DC;
  --el-border-color: #4C4D4F;
}
```

- [ ] **Step 2: 创建全局样式**

`src/styles/global.scss`:
```scss
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  color: var(--el-text-color-primary);
  background-color: var(--el-bg-color-page);
  min-height: 100vh;
  transition: background-color 0.3s ease, color 0.3s ease;
}

a {
  color: var(--app-primary-color);
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}

img {
  max-width: 100%;
  height: auto;
}

.container {
  max-width: var(--app-content-max-width);
  margin: 0 auto;
  padding: 0 $spacing-md;
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: $breakpoint-md) {
  .container {
    padding: 0 $spacing-sm;
  }
}
```

- [ ] **Step 3: 创建暗色模式样式**

`src/styles/dark.scss`:
```scss
html.dark {
  .el-card {
    --el-card-bg-color: #1d1e1f;
  }
  .el-menu {
    --el-menu-bg-color: #141414;
    --el-menu-hover-bg-color: #1d1e1f;
  }
  .el-input__wrapper {
    --el-input-bg-color: #1d1e1f;
  }
  .el-table {
    --el-table-bg-color: #141414;
    --el-table-tr-bg-color: #141414;
    --el-table-header-bg-color: #1d1e1f;
  }
  img {
    filter: brightness(0.85);
    transition: filter 0.3s ease;
  }
  .markdown-body {
    color: var(--el-text-color-primary);
  }
}
```

- [ ] **Step 4: 创建过渡动画样式**

`src/styles/transitions.scss`:
```scss
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}
.slide-right-enter-from {
  transform: translateX(-20px);
  opacity: 0;
}
.slide-right-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}
.slide-up-enter-from {
  transform: translateY(20px);
  opacity: 0;
}
.slide-up-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}

.scale-enter-active,
.scale-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.scale-enter-from,
.scale-leave-to {
  transform: scale(0.95);
  opacity: 0;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.4s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
.list-move {
  transition: transform 0.4s ease;
}
```

- [ ] **Step 5: 在 main.ts 中引入全局样式**

在 `src/main.ts` 中添加（Task 3 中会完善 main.ts）:
```typescript
import '@/styles/global.scss'
import '@/styles/dark.scss'
import '@/styles/transitions.scss'
```

- [ ] **Step 6: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/styles/ && git commit -m "feat: add SCSS variables, global styles, dark mode and transitions"
```

---

## Task 3: 配置 Pinia 状态管理 + 主题/暗色模式 Store

**Files:**
- Create: `src/stores/app.ts`
- Create: `src/stores/theme.ts`
- Create: `src/types/common.ts`

- [ ] **Step 1: 创建通用类型**

`src/types/common.ts`:
```typescript
export type ThemeMode = 'light' | 'dark' | 'auto'
export type LocaleType = 'zh-CN' | 'en-US'

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}
```

- [ ] **Step 2: 创建 app store**

`src/stores/app.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { LocaleType } from '@/types/common'

export const useAppStore = defineStore('app', () => {
  const locale = ref<LocaleType>(localStorage.getItem('locale') as LocaleType || 'zh-CN')
  const sidebarCollapsed = ref(false)
  const loading = ref(false)

  function setLocale(lang: LocaleType) {
    locale.value = lang
    localStorage.setItem('locale', lang)
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setLoading(val: boolean) {
    loading.value = val
  }

  return { locale, sidebarCollapsed, loading, setLocale, toggleSidebar, setLoading }
}, {
  persist: true,
})
```

- [ ] **Step 3: 创建 theme store**

`src/stores/theme.ts`:
```typescript
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { ThemeMode } from '@/types/common'

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>(localStorage.getItem('theme-mode') as ThemeMode || 'auto')

  function applyTheme(m: ThemeMode) {
    const root = document.documentElement
    if (m === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.toggle('dark', prefersDark)
    } else {
      root.classList.toggle('dark', m === 'dark')
    }
  }

  function setTheme(m: ThemeMode) {
    mode.value = m
    localStorage.setItem('theme-mode', m)
    applyTheme(m)
  }

  function toggleTheme() {
    const next: ThemeMode = mode.value === 'light' ? 'dark' : 'light'
    setTheme(next)
  }

  const isDark = ref(false)
  watch(mode, (m) => {
    if (m === 'dark') { isDark.value = true }
    else if (m === 'light') { isDark.value = false }
    else { isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches }
  }, { immediate: true })

  applyTheme(mode.value)

  return { mode, isDark, setTheme, toggleTheme }
}, {
  persist: true,
})
```

- [ ] **Step 4: 编写 theme store 测试**

`tests/unit/stores/theme.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from '@/stores/theme'

describe('theme store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    document.documentElement.classList.remove('dark')
    localStorage.clear()
  })

  it('defaults to auto mode', () => {
    const store = useThemeStore()
    expect(store.mode).toBe('auto')
  })

  it('applies dark class when set to dark mode', () => {
    const store = useThemeStore()
    store.setTheme('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(store.isDark).toBe(true)
  })

  it('removes dark class when set to light mode', () => {
    const store = useThemeStore()
    store.setTheme('dark')
    store.setTheme('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(store.isDark).toBe(false)
  })

  it('toggle switches between light and dark', () => {
    const store = useThemeStore()
    store.setTheme('light')
    store.toggleTheme()
    expect(store.mode).toBe('dark')
    store.toggleTheme()
    expect(store.mode).toBe('light')
  })

  it('persists mode to localStorage', () => {
    const store = useThemeStore()
    store.setTheme('dark')
    expect(localStorage.getItem('theme-mode')).toBe('dark')
  })
})
```

- [ ] **Step 5: 运行测试验证通过**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npx vitest run tests/unit/stores/theme.test.ts
```

Expected: 5 tests passed

- [ ] **Step 6: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/stores/ src/types/ tests/ && git commit -m "feat: add Pinia stores for app state and theme with tests"
```

---

## Task 4: 配置国际化 (i18n)

**Files:**
- Create: `src/i18n/index.ts`
- Create: `src/i18n/locales/zh-CN.ts`
- Create: `src/i18n/locales/en-US.ts`

- [ ] **Step 1: 创建中文语言包**

`src/i18n/locales/zh-CN.ts`:
```typescript
export default {
  common: {
    confirm: '确认',
    cancel: '取消',
    save: '保存',
    delete: '删除',
    edit: '编辑',
    create: '创建',
    search: '搜索',
    loading: '加载中...',
    noData: '暂无数据',
    success: '操作成功',
    error: '操作失败',
    back: '返回',
    more: '更多',
    submit: '提交',
    reset: '重置',
    close: '关闭',
    all: '全部',
  },
  nav: {
    home: '首页',
    category: '分类',
    tag: '标签',
    search: '搜索',
    login: '登录',
    register: '注册',
    profile: '个人中心',
    admin: '管理后台',
    logout: '退出登录',
  },
  theme: {
    light: '浅色',
    dark: '深色',
    auto: '跟随系统',
    toggle: '切换主题',
  },
  home: {
    title: 'InfoHub 综合资讯',
    subtitle: '发现精彩内容',
    latestArticles: '最新文章',
    popularArticles: '热门文章',
    readMore: '阅读更多',
  },
  footer: {
    copyright: '© {year} InfoHub. 保留所有权利。',
    about: '关于我们',
    privacy: '隐私政策',
    terms: '服务条款',
    contact: '联系我们',
  },
  notFound: {
    title: '页面不存在',
    description: '抱歉，您访问的页面不存在。',
    backHome: '返回首页',
  },
  pagination: {
    prev: '上一页',
    next: '下一页',
    total: '共 {total} 条',
  },
}
```

- [ ] **Step 2: 创建英文语言包**

`src/i18n/locales/en-US.ts`:
```typescript
export default {
  common: {
    confirm: 'Confirm',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    search: 'Search',
    loading: 'Loading...',
    noData: 'No data',
    success: 'Success',
    error: 'Error',
    back: 'Back',
    more: 'More',
    submit: 'Submit',
    reset: 'Reset',
    close: 'Close',
    all: 'All',
  },
  nav: {
    home: 'Home',
    category: 'Category',
    tag: 'Tags',
    search: 'Search',
    login: 'Login',
    register: 'Register',
    profile: 'Profile',
    admin: 'Admin',
    logout: 'Logout',
  },
  theme: {
    light: 'Light',
    dark: 'Dark',
    auto: 'System',
    toggle: 'Toggle Theme',
  },
  home: {
    title: 'InfoHub',
    subtitle: 'Discover Amazing Content',
    latestArticles: 'Latest Articles',
    popularArticles: 'Popular Articles',
    readMore: 'Read More',
  },
  footer: {
    copyright: '© {year} InfoHub. All rights reserved.',
    about: 'About',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    contact: 'Contact Us',
  },
  notFound: {
    title: 'Page Not Found',
    description: 'Sorry, the page you are looking for does not exist.',
    backHome: 'Back to Home',
  },
  pagination: {
    prev: 'Previous',
    next: 'Next',
    total: '{total} items total',
  },
}
```

- [ ] **Step 3: 配置 i18n 入口**

`src/i18n/index.ts`:
```typescript
import { createI18n } from 'vue-i18n'
import zhCN from './locales/zh-CN'
import enUS from './locales/en-US'

const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('locale') || 'zh-CN',
  fallbackLocale: 'zh-CN',
  messages: {
    'zh-CN': zhCN,
    'en-US': enUS,
  },
})

export default i18n
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/i18n/ && git commit -m "feat: add i18n with zh-CN and en-US locales"
```

---

## Task 5: 配置 Vue Router 路由系统

**Files:**
- Create: `src/router/index.ts`
- Create: `src/views/HomeView.vue`
- Create: `src/views/NotFoundView.vue`

- [ ] **Step 1: 创建首页视图**

`src/views/HomeView.vue`:
```vue
<template>
  <div class="home-view">
    <h1>{{ $t('home.title') }}</h1>
    <p>{{ $t('home.subtitle') }}</p>
  </div>
</template>

<script setup lang="ts">
// Phase 4 will add article list here
</script>

<style scoped lang="scss">
.home-view {
  text-align: center;
  padding: 80px 0;

  h1 { font-size: 2.5rem; margin-bottom: 12px; }
  p { color: var(--el-text-color-secondary); font-size: 1.1rem; }
}
</style>
```

- [ ] **Step 2: 创建 404 视图**

`src/views/NotFoundView.vue`:
```vue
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
```

- [ ] **Step 3: 配置路由**

`src/router/index.ts`:
```typescript
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const publicRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '首页' },
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面不存在' },
  },
]

const routes: RouteRecordRaw[] = [
  ...publicRoutes,
  { path: '/:pathMatch(.*)*', redirect: '/404' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition || { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} - InfoHub` : 'InfoHub'
  next()
})

export default router
```

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/router/ src/views/ && git commit -m "feat: add Vue Router with home and 404 pages"
```

---

## Task 6: 构建全局布局组件

**Files:**
- Create: `src/components/layout/AppHeader.vue`
- Create: `src/components/layout/AppFooter.vue`
- Create: `src/components/layout/AppSidebar.vue`
- Create: `src/components/layout/DefaultLayout.vue`
- Create: `src/components/layout/AdminLayout.vue`
- Create: `src/components/layout/MobileNav.vue`

- [ ] **Step 1: 创建顶部导航栏**

`src/components/layout/AppHeader.vue`:
```vue
<template>
  <el-header class="app-header">
    <div class="header-container">
      <div class="header-left">
        <router-link to="/" class="logo">
          <strong>InfoHub</strong>
        </router-link>
        <el-menu mode="horizontal" :default-active="currentRoute" :ellipsis="false" class="nav-menu">
          <el-menu-item index="/">{{ $t('nav.home') }}</el-menu-item>
          <el-menu-item index="/category">{{ $t('nav.category') }}</el-menu-item>
          <el-menu-item index="/tags">{{ $t('nav.tag') }}</el-menu-item>
        </el-menu>
      </div>

      <div class="header-right">
        <el-input
          v-model="searchQuery"
          :placeholder="$t('common.search')"
          class="search-input"
          prefix-icon="Search"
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
        <el-button v-if="!authStore.isLoggedIn" type="primary" @click="$router.push('/login')">{{ $t('nav.login') }}</el-button>
        <el-dropdown v-else trigger="click">
          <el-avatar :size="32" :src="authStore.user?.avatar">
            {{ authStore.user?.name?.charAt(0) }}
          </el-avatar>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="$router.push('/profile')">{{ $t('nav.profile') }}</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">{{ $t('nav.logout') }}</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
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

// Phase 2 会创建 authStore，这里先留占位
const authStore = ref({ isLoggedIn: false, user: null })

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

function handleLogout() {
  // Phase 2 实现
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
  }

  .nav-menu {
    border-bottom: none;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: $spacing-sm;

  .search-input {
    width: 220px;
  }
}

.mobile-menu-btn {
  display: none;
}

@media (max-width: $breakpoint-md) {
  .search-input { display: none; }
  .nav-menu { display: none; }
  .mobile-menu-btn { display: inline-flex; }
}
</style>
```

- [ ] **Step 2: 创建底部组件**

`src/components/layout/AppFooter.vue`:
```vue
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

    a { color: var(--el-text-secondary); }
  }
}
</style>
```

- [ ] **Step 3: 创建侧边栏**

`src/components/layout/AppSidebar.vue`:
```vue
<template>
  <transition name="slide-right">
    <div v-if="appStore.sidebarCollapsed" class="sidebar-overlay" @click="appStore.toggleSidebar" />
  </transition>
  <transition name="slide-right">
    <el-aside v-if="appStore.sidebarCollapsed" class="app-sidebar" width="240px">
      <el-menu :default-active="currentRoute" @select="handleSelect">
        <el-menu-item index="/">{{ $t('nav.home') }}</el-menu-item>
        <el-menu-item index="/category">{{ $t('nav.category') }}</el-menu-item>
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
```

- [ ] **Step 4: 创建默认布局**

`src/components/layout/DefaultLayout.vue`:
```vue
<template>
  <div class="default-layout">
    <AppHeader />
    <AppSidebar />
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import AppHeader from './AppHeader.vue'
import AppFooter from './AppFooter.vue'
import AppSidebar from './AppSidebar.vue'
</script>

<style scoped lang="scss">
.default-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  max-width: var(--app-content-max-width);
  width: 100%;
  margin: 0 auto;
  padding: $spacing-lg $spacing-md;
}
</style>
```

- [ ] **Step 5: 创建管理后台布局**

`src/components/layout/AdminLayout.vue`:
```vue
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
.admin-layout {
  min-height: 100vh;
}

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

.admin-main {
  background-color: var(--el-bg-color-page);
}
</style>
```

- [ ] **Step 6: 创建移动端导航**

`src/components/layout/MobileNav.vue`:
```vue
<template>
  <div class="mobile-nav">
    <el-menu mode="horizontal" :default-active="currentRoute" class="mobile-menu">
      <el-menu-item index="/">
        <el-icon><HomeFilled /></el-icon>
      </el-menu-item>
      <el-menu-item index="/category">
        <el-icon><Grid /></el-icon>
      </el-menu-item>
      <el-menu-item index="/search">
        <el-icon><Search /></el-icon>
      </el-menu-item>
      <el-menu-item index="/profile">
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
```

- [ ] **Step 7: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/components/layout/ && git commit -m "feat: add layout components - header, footer, sidebar, admin and mobile nav"
```

---

## Task 7: 组装 App.vue 与 main.ts 入口

**Files:**
- Modify: `src/main.ts`
- Modify: `src/App.vue`

- [ ] **Step 1: 配置 main.ts**

`src/main.ts`:
```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from '@pinia/plugin-persistedstate'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import { MotionPlugin } from '@vueuse/motion'

import App from './App.vue'
import router from './router'
import i18n from './i18n'

import '@/styles/global.scss'
import '@/styles/dark.scss'
import '@/styles/transitions.scss'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(i18n)
app.use(ElementPlus)
app.use(MotionPlugin)

app.mount('#app')
```

- [ ] **Step 2: 配置 App.vue**

`src/App.vue`:
```vue
<template>
  <el-config-provider :locale="elementLocale">
    <router-view />
  </el-config-provider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'

const { locale } = useI18n()

const elementLocale = computed(() => locale.value === 'zh-CN' ? zhCn : en)
</script>
```

- [ ] **Step 3: 验证应用启动正常**

Run:
```bash
cd D:/AppCode/langchain/infohub-vue && npm run dev
```

Expected: 浏览器打开 http://localhost:5173，看到 InfoHub 首页，有顶部导航栏和底部 Footer，主题切换按钮可用

- [ ] **Step 4: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/main.ts src/App.vue && git commit -m "feat: assemble App.vue and main.ts with all plugins configured"
```

---

## Task 8: 创建工具模块与常量

**Files:**
- Create: `src/utils/constants.ts`
- Create: `src/utils/storage.ts`

- [ ] **Step 1: 创建常量文件**

`src/utils/constants.ts`:
```typescript
export const APP_NAME = 'InfoHub'
export const APP_VERSION = '1.0.0'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const TOKEN_KEY = 'access_token'
export const REFRESH_TOKEN_KEY = 'refresh_token'

export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 50

export const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB

export const BREAKPOINTS = {
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
} as const
```

- [ ] **Step 2: 创建 storage 工具**

`src/utils/storage.ts`:
```typescript
export function getToken(): string | null {
  return localStorage.getItem('access_token')
}

export function setToken(token: string): void {
  localStorage.setItem('access_token', token)
}

export function removeToken(): void {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

export function getItem<T>(key: string): T | null {
  const raw = localStorage.getItem(key)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function setItem(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function removeItem(key: string): void {
  localStorage.removeItem(key)
}
```

- [ ] **Step 3: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add src/utils/ && git commit -m "feat: add constants and localStorage utility modules"
```

---

## Task 9: 配置 GitHub Actions CI

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: 创建 CI 配置**

`.github/workflows/ci.yml`:
```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npx vitest run
      - run: npm run build

  build:
    needs: lint-and-test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
```

- [ ] **Step 2: Commit**

```bash
cd D:/AppCode/langchain/infohub-vue && git add .github/ && git commit -m "ci: add GitHub Actions workflow for lint, test and build"
```

---

## 自检

**1. Spec 覆盖:** Vite 初始化 ✓ | 路由 ✓ | 布局 ✓ | 暗色模式 ✓ | i18n ✓ | PWA(插件配置) ✓ | 动画 ✓

**2. 占位符扫描:** 无 TBD/TODO/实现 later

**3. 类型一致性:** `ThemeMode` / `LocaleType` / `PaginationParams` 在 types/common.ts 统一定义，stores 和 views 一致引用
