import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/profile', redirect: '/settings' },
  { path: '/profile/:username', name: 'UserProfile', component: () => import('@/views/user/ProfileView.vue'), meta: { title: '用户主页' } },
  { path: '/settings', name: 'UserSettings', component: () => import('@/views/user/SettingsView.vue'), meta: { title: '个人设置', auth: true } },
  { path: '/favorites', name: 'UserFavorites', component: () => import('@/views/user/FavoritesView.vue'), meta: { title: '我的收藏', auth: true } },
  { path: '/history', name: 'UserHistory', component: () => import('@/views/user/HistoryView.vue'), meta: { title: '阅读历史', auth: true } },
  { path: '/profile/:username/followers', name: 'UserFollowers', component: () => import('@/views/user/FollowersView.vue'), meta: { title: '粉丝', auth: true } },
  { path: '/profile/:username/following', name: 'UserFollowing', component: () => import('@/views/user/FollowersView.vue'), meta: { title: '关注', auth: true } },
  { path: '/messages', name: 'Messages', component: () => import('@/views/user/MessagesView.vue'), meta: { title: '消息通知', auth: true } },
]

export default routes
