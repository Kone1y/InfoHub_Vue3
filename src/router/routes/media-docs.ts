import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/docs', name: 'ApiDocs', component: () => import('@/views/docs/ApiDocsView.vue'), meta: { title: 'API 文档' } },
]

export default routes
