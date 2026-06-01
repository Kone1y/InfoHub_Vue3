# InfoHub Vue - 综合资讯与内容平台

InfoHub 是一个功能丰富的综合资讯与内容管理平台，基于 Vue 3 + TypeScript 构建，支持文章管理、用户系统、评论互动、搜索引擎优化、管理后台等完整功能。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3.5 + TypeScript 6 |
| 构建 | Vite 6 |
| UI 组件库 | Element Plus 2.9 |
| 状态管理 | Pinia 3 + pinia-plugin-persistedstate |
| 路由 | Vue Router 4 |
| 国际化 | vue-i18n 9 (中文/英文) |
| HTTP 请求 | Axios (JWT 认证 + 自动刷新) |
| Markdown | markdown-it + highlight.js |
| 图表 | ECharts 6 + vue-echarts |
| PWA | vite-plugin-pwa (Service Worker + 离线缓存) |
| 样式 | SCSS + CSS 自定义属性 (深色/浅色主题) |
| 测试 | Vitest + happy-dom |
| 工具库 | dayjs, @vueuse/core |

## 快速开始

### 环境要求

- **Node.js** >= 18 (推荐 20.x)
- **npm** >= 9 或 **pnpm** >= 8

### 安装与运行

```bash
# 克隆项目
git clone <repo-url>
cd infohub-vue

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

启动后访问 **http://localhost:5173** 即可看到项目。

### 其他命令

```bash
# 类型检查 + 生产构建
npm run build

# 预览生产构建结果
npm run preview

# 运行测试
npx vitest run

# 运行测试（监听模式）
npx vitest
```

## 项目结构

```
infohub-vue/
├── public/                     # 静态资源（不经过构建处理）
│   ├── favicon.svg             #   站点图标
│   ├── icons.svg               #   SVG 图标集
│   └── robots.txt              #   搜索引擎爬虫规则
├── src/
│   ├── api/                    # API 请求层 — 封装所有后端接口调用
│   │   ├── request.ts           #   Axios 实例、拦截器、JWT 自动刷新
│   │   ├── auth.ts              #   登录、注册、刷新令牌
│   │   ├── article.ts           #   文章 CRUD、获取上下篇
│   │   ├── category.ts          #   分类查询
│   │   ├── tag.ts              #   标签查询
│   │   ├── user.ts             #   用户资料、关注、收藏、历史
│   │   ├── comment.ts           #   评论 CRUD、点赞
│   │   ├── search.ts            #   搜索、搜索建议
│   │   ├── notification.ts      #   通知列表、未读数、标记已读
│   │   ├── upload.ts           #   媒体文件上传、删除、批量删除
│   │   └── admin.ts             #   管理后台：统计、文章/用户/评论管理、站点设置、数据分析
│   │
│   ├── components/             # 可复用组件
│   │   ├── layout/             #   布局组件
│   │   │   ├── DefaultLayout.vue #     默认布局（顶部导航 + 侧边栏 + 内容区 + 底栏）
│   │   │   ├── AdminLayout.vue    #     管理后台布局（深色侧边栏 + 路由视图）
│   │   │   ├── AppHeader.vue      #     顶部导航栏（Logo、搜索、语言切换、用户菜单）
│   │   │   ├── AppSidebar.vue     #     桌面端侧边栏导航
│   │   │   ├── AppFooter.vue      #     页脚（版权、链接）
│   │   │   └── MobileNav.vue      #     移动端底部导航栏
│   │   │
│   │   ├── common/             #   通用组件
│   │   │   ├── ArticleCard.vue    #     文章卡片（标题、摘要、作者、时间）
│   │   │   ├── CategoryTag.vue     #     分类标签
│   │   │   ├── RichText.vue       #     Markdown 渲染器（highlight.js 代码高亮）
│   │   │   ├── ImageUpload.vue    #     图片上传组件
│   │   │   ├── LikeButton.vue      #     点赞按钮（带动画）
│   │   │   ├── BookmarkButton.vue  #     收藏按钮
│   │   │   ├── ShareButton.vue    #     分享按钮（复制链接、Twitter、Facebook）
│   │   │   └── NotificationBell.vue #   通知铃铛（气泡 + 弹出面板）
│   │   │
│   │   ├── auth/               #   认证相关组件
│   │   │   ├── CaptchaInput.vue   #     验证码输入框
│   │   │   └── OAuthButtons.vue   #     第三方登录按钮（GitHub、Google）
│   │   │
│   │   ├── editor/             #   编辑器组件
│   │   │   └── MarkdownEditor.vue #     Markdown 分栏编辑器（工具栏 + 实时预览）
│   │   │
│   │   ├── comment/            #   评论组件
│   │   │   ├── CommentList.vue    #     评论列表（排序、骨架屏）
│   │   │   ├── CommentItem.vue    #     单条评论（支持嵌套回复、点赞、删除）
│   │   │   └── CommentForm.vue    #     评论/回复表单（Ctrl+Enter 提交）
│   │   │
│   │   ├── user/               #   用户相关组件
│   │   │   ├── UserAvatar.vue     #     用户头像（支持编辑、多尺寸）
│   │   │   ├── UserCard.vue       #     用户信息卡片
│   │   │   └── FollowButton.vue    #     关注/取关按钮
│   │   │
│   │   ├── admin/              #   管理后台组件
│   │   │   ├── StatCard.vue       #     数据统计卡片（图标、数值、趋势）
│   │   │   └── ChartPanel.vue     #     ECharts 图表面板封装
│   │   │
│   │   ├── media/              #   媒体库组件
│   │   │   ├── MediaItem.vue      #     单个媒体文件卡片（缩略图、选中、复制 URL）
│   │   │   ├── MediaGrid.vue      #     媒体文件网格布局
│   │   │   └── MediaUpload.vue    #     拖拽上传区域（进度条）
│   │   │
│   │   └── docs/               #   API 文档组件
│   │       ├── EndpointCard.vue   #     API 端点卡片（方法标签、参数表、响应预览）
│   │       └── EndpointGroup.vue   #     API 端点分组
│   │
│   ├── composables/            # Vue 组合式函数（Hooks）
│   │   ├── useAuth.ts          #   认证逻辑封装（登录、注册、登出）
│   │   ├── usePagination.ts    #   通用分页逻辑（页码、偏移量、边界判断）
│   │   ├── usePermission.ts    #   RBAC 权限判断（基于角色的访问控制）
│   │   ├── useSearch.ts        #   搜索逻辑（防抖搜索、结果管理）
│   │   ├── useSeo.ts           #   SEO 设置（document.title、OG meta 标签）
│   │   └── useUpload.ts        #   文件上传逻辑
│   │
│   ├── stores/                 # Pinia 状态管理
│   │   ├── app.ts              #   应用全局状态（侧边栏折叠、移动端检测）
│   │   ├── auth.ts             #   认证状态（token、用户信息、角色判断，持久化）
│   │   ├── theme.ts            #   主题状态（深色/浅色/跟随系统，持久化）
│   │   ├── content.ts          #   内容状态（文章列表、分类、标签）
│   │   ├── user.ts             #   用户状态（个人资料、收藏、历史）
│   │   ├── comment.ts          #   评论状态（列表、添加、删除、点赞）
│   │   ├── notification.ts     #   通知状态（列表、未读数）
│   │   ├── admin.ts            #   管理后台状态（统计、站点设置）
│   │   └── media.ts            #   媒体库状态（文件列表、选择管理）
│   │
│   ├── views/                  # 页面视图
│   │   ├── HomeView.vue        #   首页（最新文章、热门文章）
│   │   ├── LoginView.vue       #   登录页
│   │   ├── RegisterView.vue    #   注册页
│   │   ├── ForgotPassword.vue  #   忘记密码页
│   │   ├── NotFoundView.vue    #   404 页面
│   │   ├── SearchView.vue      #   搜索结果页（分类筛选、排序）
│   │   ├── SitemapView.vue     #   动态 XML 站点地图
│   │   ├── FeedView.vue        #   RSS 2.0 订阅源
│   │   ├── content/            #   内容相关页面
│   │   │   ├── ArticleListView.vue #  文章列表页
│   │   │   ├── ArticleView.vue     #  文章详情页（Markdown 渲染、上下篇导航）
│   │   │   ├── CategoryListView.vue # 分类列表页
│   │   │   ├── CategoryView.vue    #  分类下文章页
│   │   │   ├── TagListView.vue     #  标签列表页
│   │   │   └── TagView.vue         #  标签下文章页
│   │   ├── editor/             #   编辑器页面
│   │   │   └── ArticleEditor.vue   #  文章编辑器（新建/编辑、Markdown 预览、自动保存）
│   │   ├── user/               #   用户中心页面
│   │   │   ├── ProfileView.vue     #  用户主页（资料、关注/粉丝统计）
│   │   │   ├── SettingsView.vue    #  个人设置（基本信息、修改密码）
│   │   │   ├── FavoritesView.vue   #  我的收藏
│   │   │   ├── HistoryView.vue     #  阅读历史
│   │   │   ├── FollowersView.vue   #  粉丝/关注列表
│   │   │   └── MessagesView.vue    #  消息通知页
│   │   ├── admin/              #   管理后台页面
│   │   │   ├── DashboardView.vue  #  控制台（统计卡片、趋势图、分类饼图）
│   │   │   ├── ArticlesAdmin.vue   #  文章管理（搜索、状态筛选、批量操作）
│   │   │   ├── UsersAdmin.vue      #  用户管理（搜索、角色筛选、封禁/解封）
│   │   │   ├── CommentsAdmin.vue   #  评论管理（审核、标记垃圾、删除）
│   │   │   ├── SettingsAdmin.vue   #  站点设置（基本/评论/邮件配置）
│   │   │   ├── AnalyticsView.vue   #  数据分析（趋势图、分类分布、时间范围）
│   │   │   └── MediaLibrary.vue    #  媒体库（上传、搜索、筛选、批量删除）
│   │   └── docs/               #   文档页面
│   │       └── ApiDocsView.vue    #  API 文档页（认证、文章、评论、用户、搜索分组）
│   │
│   ├── router/                 # 路由配置
│   │   ├── index.ts            #   路由实例（合并所有路由模块、滚动行为）
│   │   ├── guards.ts           #   路由守卫（白名单、登录验证、角色权限验证）
│   │   └── routes/             #   路由模块
│   │       ├── content.ts      #     内容路由（文章、分类、标签、编辑器、搜索）
│   │       ├── user.ts         #     用户路由（资料、设置、收藏、历史、粉丝、消息）
│   │       ├── admin.ts        #     管理后台路由（仪表盘、文章/用户/评论/设置/分析/媒体管理）
│   │       └── media-docs.ts   #     媒体与文档路由
│   │
│   ├── types/                  # TypeScript 类型定义
│   │   ├── api.ts              #   通用 API 响应类型（ApiResponse、PaginatedData）
│   │   ├── article.ts          #   文章相关类型
│   │   ├── auth.ts             #   认证相关类型
│   │   ├── user.ts             #   用户相关类型（资料、设置、关注、收藏、历史）
│   │   ├── comment.ts          #   评论类型、搜索结果类型
│   │   ├── notification.ts     #   通知类型
│   │   ├── media.ts            #   媒体文件类型
│   │   └── common.ts           #   通用类型
│   │
│   ├── styles/                 # 全局样式
│   │   ├── variables.scss      #   SCSS 变量（颜色、间距、断点、布局）+ CSS 自定义属性（深色模式）
│   │   ├── global.scss         #   全局样式重置与基础样式
│   │   ├── dark.scss           #   暗色模式覆盖样式
│   │   └── transitions.scss    #   路由切换过渡动画
│   │
│   ├── i18n/                   # 国际化
│   │   ├── index.ts            #   i18n 实例配置
│   │   ├── locales/zh-CN.ts   #     中文语言包
│   │   └── locales/en-US.ts   #     英文语言包
│   │
│   ├── utils/                  # 工具函数
│   │   ├── constants.ts        #   常量定义
│   │   ├── format.ts           #   格式化（日期、相对时间、阅读时长、数字）
│   │   ├── storage.ts          #   本地存储（token、refresh token 的读写删除）
│   │   └── seo.ts              #   SEO 工具（动态设置/移除 meta 标签）
│   │
│   ├── main.ts                 # 应用入口（创建 Vue 实例、注册插件）
│   └── App.vue                 # 根组件
│
├── tests/                      # 测试文件
│   └── unit/
│       ├── stores/
│       │   ├── theme.test.ts   #   主题 store 测试
│       │   ├── auth.test.ts    #   认证 store 测试
│       │   ├── content.test.ts #   内容 store 测试
│       │   ├── user.test.ts    #   用户 store 测试
│       │   └── media.test.ts   #   媒体 store 测试
│       └── composables/
│           ├── usePagination.test.ts #  分页 composable 测试
│           ├── usePermission.test.ts #  权限 composable 测试
│           └── useSeo.test.ts        #  SEO composable 测试
│
├── vite.config.ts               # Vite 配置（插件、别名、SCSS、PWA、代码分割、代理）
├── vitest.config.ts             # 测试配置
├── tsconfig.json                # TypeScript 配置入口
├── tsconfig.app.json            # 应用 TS 配置
├── tsconfig.node.json           # Node 端 TS 配置
├── index.html                   # HTML 入口
├── package.json                 # 依赖与脚本
└── env.d.ts                     # 环境变量类型声明
```

## 环境变量

在项目根目录创建 `.env` 文件：

```env
# 后端 API 地址
VITE_API_BASE_URL=http://localhost:3000/api
```

可选创建 `.env.development`（开发环境）和 `.env.production`（生产环境）分别配置不同地址。

## 部署指南

### 方式一：静态部署（Nginx）

```bash
# 1. 构建生产版本
npm run build

# 2. 将 dist/ 目录上传到服务器
scp -r dist/* user@server:/var/www/infohub/

# 3. 配置 Nginx
```

Nginx 配置示例 (`/etc/nginx/sites-available/infohub`)：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/infohub;
    index index.html;

    # SPA 路由回退
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;
    gzip_min_length 1024;
}
```

```bash
# 启用配置
sudo ln -s /etc/nginx/sites-available/infohub /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 方式二：Docker 部署

```dockerfile
# Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
# 构建镜像
docker build -t infohub-vue .

# 运行容器
docker run -d -p 80:80 --name infohub infohub-vue
```

### 方式三：Vercel / Netlify 部署

直接连接 Git 仓库，设置：

- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **环境变量**: `VITE_API_BASE_URL` 设为生产环境 API 地址

对于 Vercel 还需在项目根目录创建 `vercel.json`：

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## 开发过程中遇到的问题与解决方法

### 1. Vite 8 与 Node 20 不兼容

**问题**: 使用 Vite 8 时构建报错，原因是 Vite 8 默认使用 rolldown 打包器，与 Node 20.18 存在兼容性问题。

**解决**: 降级到 Vite 6 + @vitejs/plugin-vue 5：

```bash
npm install vite@6 @vitejs/plugin-vue@5 -D
```

### 2. Vitest `@/` 路径别名解析失败

**问题**: 测试文件中使用 `import { xxx } from '@/stores/auth'` 报错找不到模块。

**解决**: 在 `vitest.config.ts` 顶层配置 `resolve.alias`（不能嵌套在 `test` 字段内）：

```typescript
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: { environment: 'happy-dom' },
})
```

### 3. 打包后 highlight.js 体积过大

**问题**: RichText 组件将 highlight.js 打入主包，导致单个 chunk 超过 1MB，构建报警告。

**解决**: 在 `vite.config.ts` 中配置 `manualChunks` 拆分大依赖：

```typescript
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'highlight.js': ['highlight.js'],
        'markdown-it': ['markdown-it'],
        'echarts': ['echarts', 'vue-echarts'],
      },
    },
  },
}
```

### 4. SCSS 嵌套缺少闭合花括号

**问题**: 多个 Vue 组件中 SCSS 写成单行嵌套时遗漏了 `}` 闭合符，导致构建失败：

```scss
// 错误写法
.article-item { cursor: pointer; .article-content { h3 { ... } p { ... } }

// 正确写法
.article-item { cursor: pointer;
  .article-content {
    h3 { ... }
    p { ... }
  }
}
```

**解决**: 将所有 SCSS 嵌套改为多行格式，确保每层花括号正确闭合。

### 5. Vue defineProps 中类型过于复杂

**问题**: `defineProps<{ group: { name: string; endpoints: Array<{ method: string; params: Array<...> }> } }>()` 类型嵌套过深，Vue 编译器无法解析。

**解决**: 将复杂类型提取为独立的 `interface` 定义：

```typescript
interface EndpointParam { name: string; type: string; required: boolean; description: string }
interface Endpoint { method: string; path: string; params: EndpointParam[]; response: string }
interface EndpointGroupData { name: string; description: string; endpoints: Endpoint[] }
defineProps<{ group: EndpointGroupData }>()
```

### 6. i18n 对象中存在重复 key

**问题**: `admin` 命名空间下同时存在 `analytics: '数据分析'`（字符串）和 `analytics: { viewsOverTime: '...' }`（对象），导致 esbuild 报 "Duplicate key" 警告。

**解决**: 将简单标签改为不同键名 `analyticsLabel: '数据分析'`，避免与嵌套对象键冲突。

### 7. Element Plus 图标名称不存在

**问题**: 引用 `@element-plus/icons-vue` 中的 `Language` 图标，运行时报 "component not found"。

**解决**: 该图标在当前版本中不存在，改用纯文字按钮实现语言切换功能。

### 8. Axios JWT 过期自动刷新的竞态处理

**问题**: 多个请求同时 401 时，会重复触发 refresh token 请求。

**解决**: 在 `request.ts` 拦截器中使用队列模式 —— 第一个 401 触发 refresh，后续 401 排队等待，token 刷新完成后统一重放。

## 功能模块概览

| 模块 | 主要功能 |
|------|----------|
| 内容管理 | 文章 CRUD、分类/标签管理、Markdown 编辑器、文章搜索 |
| 用户系统 | 注册/登录、JWT 认证、个人资料、关注/粉丝、收藏、阅读历史 |
| 互动系统 | 评论（嵌套回复）、点赞、收藏、分享 |
| 管理后台 | 数据看板、文章/用户/评论管理、站点设置、数据分析 |
| 媒体库 | 文件上传（拖拽）、网格展示、搜索筛选、批量操作 |
| SEO | 动态 meta 标签、XML 站点地图、RSS 订阅源、robots.txt |
| 通知系统 | 实时通知铃铛、消息列表、标记已读、类型筛选 |
| 国际化 | 中文/英文切换、完整翻译覆盖 |
| 主题 | 深色/浅色模式、跟随系统、持久化 |
| PWA | Service Worker、离线缓存、API 缓存策略 |
| API 文档 | 可视化接口文档、参数表、响应示例 |
