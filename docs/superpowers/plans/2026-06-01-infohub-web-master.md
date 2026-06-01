# InfoHub Web — 综合资讯平台 总览计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 使用 Vue3 + Element Plus 构建一个功能丰富的信息门户/内容平台 Web 应用，作为 InfoHub Android 应用的 Web 端互补产品。

**Architecture:** Vue3 Composition API + Pinia 状态管理 + Vue Router 路由 + TypeScript + Vite 构建。模块化设计，按功能域拆分为独立子系统。

**Tech Stack:** Vue 3 · TypeScript · Vite · Element Plus · Pinia · Vue Router · vue-i18n · Pinia Plugin Persistedstate · Markdown 编辑器 · ECharts · Day.js · vueuse · vite-plugin-pwa · @vueuse/motion

---

## 子系统分解

本项目拆分为 **8 个独立子系统计划**，每个可独立开发、测试和部署：

| # | 子系统计划 | 文件 | 核心内容 |
|---|----------|------|---------|
| 1 | [项目骨架与基础设施](./2026-06-01-infohub-web-1-foundation.md) | Phase 1 | Vite项目、路由、布局、暗色模式、i18n、PWA、动画系统 |
| 2 | [用户认证体系](./2026-06-01-infohub-web-2-auth.md) | Phase 2 | 注册/登录、JWT、OAuth(GitHub/Google)、密码重置 |
| 3 | [角色权限与用户中心](./2026-06-01-infohub-web-3-users.md) | Phase 3 | RBAC权限、用户资料、收藏、历史、关注/粉丝 |
| 4 | [内容管理与发布](./2026-06-01-infohub-web-4-content.md) | Phase 4 | Markdown编辑器、分类/标签、图片上传、文章CRUD |
| 5 | [搜索与互动系统](./2026-06-01-infohub-web-5-interaction.md) | Phase 5 | 全文搜索、筛选、评论/回复、点赞收藏分享 |
| 6 | [管理后台](./2026-06-01-infohub-web-6-admin.md) | Phase 6 | Dashboard、内容审核、用户管理、系统配置、数据统计 |
| 7 | [SEO与通知系统](./2026-06-01-infohub-web-7-seo-notify.md) | Phase 7 | SEO优化、站点地图、RSS、邮件/站内通知 |
| 8 | [媒体资源库与API文档](./2026-06-01-infohub-web-8-media-api.md) | Phase 8 | 文件管理、图片CDN、附件上传、API文档中心 |

---

## 技术架构总览

```
InfoHub-Web/
├── public/
│   ├── favicon.ico
│   ├── manifest.json              # PWA
│   ├── robots.txt                 # SEO
│   ├── sitemap.xml                # SEO
│   └── sw.js                      # PWA Service Worker
├── src/
│   ├── main.ts                    # 应用入口
│   ├── App.vue                    # 根组件
│   ├── env.d.ts                   # 环境变量类型
│   ├── router/
│   │   ├── index.ts               # 路由配置
│   │   ├── guards.ts              # 路由守卫(认证/权限)
│   │   └── routes/
│   │       ├── public.ts          # 公开页面路由
│   │       ├── user.ts            # 用户页面路由
│   │       ├── content.ts         # 内容页面路由
│   │       └── admin.ts           # 管理后台路由
│   ├── stores/
│   │   ├── auth.ts                # 认证状态
│   │   ├── user.ts                # 用户信息
│   │   ├── theme.ts               # 主题/暗色模式
│   │   ├── app.ts                 # 全局应用状态
│   │   ├── content.ts             # 内容/文章
│   │   ├── comment.ts             # 评论
│   │   ├── notification.ts        # 通知
│   │   └── admin.ts               # 管理后台状态
│   ├── views/
│   │   ├── public/
│   │   │   ├── HomeView.vue       # 首页
│   │   │   ├── LoginView.vue      # 登录
│   │   │   ├── RegisterView.vue   # 注册
│   │   │   ├── ForgotPassword.vue # 忘记密码
│   │   │   └── SearchView.vue     # 搜索
│   │   ├── content/
│   │   │   ├── ArticleListView.vue # 文章列表
│   │   │   ├── ArticleView.vue    # 文章详情
│   │   │   ├── CategoryView.vue   # 分类页
│   │   │   └── TagView.vue        # 标签页
│   │   ├── editor/
│   │   │   ├── ArticleEditor.vue  # 文章编辑器
│   │   │   └── MarkdownEditor.vue # Markdown组件
│   │   ├── user/
│   │   │   ├── ProfileView.vue   # 个人主页
│   │   │   ├── SettingsView.vue   # 个人设置
│   │   │   ├── FavoritesView.vue  # 我的收藏
│   │   │   ├── HistoryView.vue    # 阅读历史
│   │   │   ├── FollowersView.vue  # 关注/粉丝
│   │   │   └── MessagesView.vue   # 消息通知
│   │   └── admin/
│   │       ├── DashboardView.vue # 数据概览
│   │       ├── ArticlesAdmin.vue # 文章管理
│   │       ├── UsersAdmin.vue    # 用户管理
│   │       ├── CommentsAdmin.vue # 评论管理
│   │       ├── SettingsAdmin.vue # 系统配置
│   │       └── AnalyticsView.vue # 数据分析
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppHeader.vue      # 顶部导航栏
│   │   │   ├── AppFooter.vue      # 底部
│   │   │   ├── AppSidebar.vue     # 侧边栏
│   │   │   ├── AdminLayout.vue   # 管理后台布局
│   │   │   └── MobileNav.vue      # 移动端导航
│   │   ├── common/
│   │   │   ├── ArticleCard.vue   # 文章卡片
│   │   │   ├── CategoryTag.vue   # 分类标签
│   │   │   ├── SearchBar.vue      # 搜索栏
│   │   │   ├── LoadingState.vue  # 加载状态
│   │   │   ├── EmptyState.vue    # 空状态
│   │   │   ├── ErrorState.vue    # 错误状态
│   │   │   ├── Pagination.vue    # 分页
│   │   │   ├── ImageUpload.vue   # 图片上传
│   │   │   ├── RichText.vue      # 富文本展示
│   │   │   └── ConfirmDialog.vue # 确认弹窗
│   │   ├── auth/
│   │   │   ├── OAuthButtons.vue  # 第三方登录按钮
│   │   │   └── CaptchaInput.vue  # 验证码输入
│   │   ├── comment/
│   │   │   ├── CommentList.vue   # 评论列表
│   │   │   ├── CommentItem.vue   # 单条评论
│   │   │   └── CommentForm.vue   # 评论表单
│   │   ├── user/
│   │   │   ├── UserAvatar.vue     # 用户头像
│   │   │   ├── UserCard.vue      # 用户卡片
│   │   │   └── FollowButton.vue  # 关注按钮
│   │   └── admin/
│   │       ├── StatCard.vue      # 统计卡片
│   │       ├── DataTable.vue     # 数据表格
│   │       └── ChartPanel.vue    # 图表面板
│   ├── composables/
│   │   ├── useAuth.ts            # 认证逻辑
│   │   ├── useTheme.ts           # 主题切换
│   │   ├── useI18n.ts            # 国际化辅助
│   │   ├── usePagination.ts      # 分页逻辑
│   │   ├── useSearch.ts          # 搜索逻辑
│   │   ├── useUpload.ts          # 文件上传
│   │   ├── useNotification.ts   # 通知逻辑
│   │   └── usePermission.ts      # 权限检查
│   ├── api/
│   │   ├── request.ts            # Axios 实例 + 拦截器
│   │   ├── auth.ts               # 认证 API
│   │   ├── user.ts               # 用户 API
│   │   ├── article.ts            # 文章 API
│   │   ├── comment.ts            # 评论 API
│   │   ├── category.ts           # 分类 API
│   │   ├── tag.ts                # 标签 API
│   │   ├── upload.ts             # 上传 API
│   │   ├── search.ts             # 搜索 API
│   │   ├── notification.ts       # 通知 API
│   │   └── admin.ts              # 管理后台 API
│   ├── types/
│   │   ├── auth.ts               # 认证类型
│   │   ├── user.ts               # 用户类型
│   │   ├── article.ts            # 文章类型
│   │   ├── comment.ts            # 评论类型
│   │   ├── common.ts             # 通用类型
│   │   └── api.ts                # API 响应类型
│   ├── utils/
│   │   ├── format.ts             # 格式化工具
│   │   ├── storage.ts            # localStorage封装
│   │   ├── validators.ts         # 表单验证
│   │   ├── seo.ts                # SEO工具
│   │   └── constants.ts          # 常量
│   ├── styles/
│   │   ├── variables.scss        # CSS 变量
│   │   ├── global.scss          # 全局样式
│   │   ├── transitions.scss     # 过渡动画
│   │   └── dark.scss             # 暗色模式样式
│   ├── i18n/
│   │   ├── index.ts              # i18n 配置
│   │   └── locales/
│   │       ├── zh-CN.ts          # 中文
│   │       └── en-US.ts          # 英文
│   └── assets/
│       ├── images/               # 静态图片
│       └── icons/                # 图标
├── tests/
│   ├── unit/
│   │   ├── stores/
│   │   ├── composables/
│   │   └── utils/
│   └── e2e/
│       ├── auth.spec.ts
│       ├── content.spec.ts
│       └── admin.spec.ts
├── .env                          # 环境变量
├── .env.development              # 开发环境
├── .env.production               # 生产环境
├── vite.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 推荐开发顺序

```
Phase 1: 项目骨架 (基础设施) ───── 所有后续Phase的前置
    │
Phase 2: 用户认证 (登录注册/OAuth)
    │
Phase 3: 用户中心 (权限/资料/关注)
    │
Phase 4: 内容管理 (编辑器/分类标签)
    │
Phase 5: 搜索与互动 (搜索/评论/点赞)
    │
Phase 6: 管理后台 (Dashboard/审核/配置)
    │
Phase 7: SEO与通知 (SEO/RSS/通知)
    │
Phase 8: 媒体与API (文件管理/API文档)
```

每个 Phase 产出可运行的软件，可独立测试。Phase 1 是所有后续 Phase 的前置依赖。
