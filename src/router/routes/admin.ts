import type { RouteRecordRaw } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/admin',
    component: AdminLayout,
    children: [
      { path: '', name: 'AdminDashboard', component: () => import('@/views/admin/DashboardView.vue'), meta: { title: 'Dashboard', roles: ['admin'] } },
      { path: 'articles', name: 'AdminArticles', component: () => import('@/views/admin/ArticlesAdmin.vue'), meta: { title: '文章管理', roles: ['admin'] } },
      { path: 'users', name: 'AdminUsers', component: () => import('@/views/admin/UsersAdmin.vue'), meta: { title: '用户管理', roles: ['admin'] } },
      { path: 'comments', name: 'AdminComments', component: () => import('@/views/admin/CommentsAdmin.vue'), meta: { title: '评论管理', roles: ['admin'] } },
      { path: 'settings', name: 'AdminSettings', component: () => import('@/views/admin/SettingsAdmin.vue'), meta: { title: '系统配置', roles: ['admin'] } },
      { path: 'analytics', name: 'AdminAnalytics', component: () => import('@/views/admin/AnalyticsView.vue'), meta: { title: '数据分析', roles: ['admin'] } },
    ],
  },
]

export default routes
