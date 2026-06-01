import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/articles',
    name: 'ArticleList',
    component: () => import('@/views/content/ArticleListView.vue'),
    meta: { title: '文章列表' },
  },
  {
    path: '/article/:id',
    name: 'ArticleDetail',
    component: () => import('@/views/content/ArticleView.vue'),
    meta: { title: '文章详情' },
  },
  {
    path: '/categories',
    name: 'CategoryList',
    component: () => import('@/views/content/CategoryListView.vue'),
    meta: { title: '分类' },
  },
  {
    path: '/category/:slug',
    name: 'CategoryDetail',
    component: () => import('@/views/content/CategoryView.vue'),
    meta: { title: '分类详情' },
  },
  {
    path: '/tags',
    name: 'TagList',
    component: () => import('@/views/content/TagListView.vue'),
    meta: { title: '标签' },
  },
  {
    path: '/tag/:slug',
    name: 'TagDetail',
    component: () => import('@/views/content/TagView.vue'),
    meta: { title: '标签详情' },
  },
  {
    path: '/editor/new',
    name: 'ArticleNew',
    component: () => import('@/views/editor/ArticleEditor.vue'),
    meta: { title: '写文章', auth: true },
  },
  {
    path: '/editor/:id/edit',
    name: 'ArticleEdit',
    component: () => import('@/views/editor/ArticleEditor.vue'),
    meta: { title: '编辑文章', auth: true },
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/SearchView.vue'),
    meta: { title: '搜索' },
  },
  { path: '/sitemap.xml', name: 'Sitemap', component: () => import('@/views/SitemapView.vue') },
  { path: '/feed.xml', name: 'Feed', component: () => import('@/views/FeedView.vue') },
]

export default routes
