<template>
  <div class="api-docs">
    <div class="docs-header">
      <h1>{{ $t('docs.apiDocs') }}</h1>
      <p>{{ $t('docs.apiBase') }}: {{ apiBase }}</p>
      <p>{{ $t('docs.apiVersion') }}: v1.0</p>
    </div>
    <EndpointGroup v-for="group in apiGroups" :key="group.name" :group="group" />
  </div>
</template>

<script setup lang="ts">
import EndpointGroup from '@/components/docs/EndpointGroup.vue'

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api'

const apiGroups = [
  { name: '认证 (Auth)', description: '用户注册、登录、令牌管理', endpoints: [
    { method: 'POST', path: '/auth/register', description: '用户注册', params: [{ name: 'username', type: 'string', required: true, description: '用户名' }, { name: 'email', type: 'string', required: true, description: '邮箱' }, { name: 'password', type: 'string', required: true, description: '密码' }], response: JSON.stringify({ code: 0, data: { accessToken: '...', refreshToken: '...', user: { id: '...', username: '...' } } }, null, 2) },
    { method: 'POST', path: '/auth/login', description: '用户登录', params: [{ name: 'email', type: 'string', required: true, description: '邮箱' }, { name: 'password', type: 'string', required: true, description: '密码' }], response: JSON.stringify({ code: 0, data: { accessToken: '...', refreshToken: '...' } }, null, 2) },
    { method: 'POST', path: '/auth/refresh', description: '刷新令牌', params: [{ name: 'refreshToken', type: 'string', required: true, description: '刷新令牌' }], response: JSON.stringify({ code: 0, data: { accessToken: '...' } }, null, 2) },
    { method: 'GET', path: '/auth/me', description: '获取当前用户信息', params: [], response: JSON.stringify({ code: 0, data: { id: '...', username: '...', email: '...' } }, null, 2) },
  ] },
  { name: '文章 (Articles)', description: '文章的 CRUD 操作', endpoints: [
    { method: 'GET', path: '/articles', description: '获取文章列表', params: [{ name: 'page', type: 'number', required: false, description: '页码' }, { name: 'pageSize', type: 'number', required: false, description: '每页数量' }], response: JSON.stringify({ code: 0, data: { list: [], total: 0 } }, null, 2) },
    { method: 'GET', path: '/articles/:id', description: '获取文章详情', params: [{ name: 'id', type: 'string', required: true, description: '文章ID' }], response: JSON.stringify({ code: 0, data: { id: '...', title: '...' } }, null, 2) },
    { method: 'POST', path: '/articles', description: '创建文章', params: [{ name: 'title', type: 'string', required: true, description: '标题' }, { name: 'content', type: 'string', required: true, description: '内容' }], response: JSON.stringify({ code: 0, data: { id: '...' } }, null, 2) },
    { method: 'PUT', path: '/articles/:id', description: '更新文章', params: [{ name: 'id', type: 'string', required: true, description: '文章ID' }], response: JSON.stringify({ code: 0, data: { id: '...' } }, null, 2) },
    { method: 'DELETE', path: '/articles/:id', description: '删除文章', params: [{ name: 'id', type: 'string', required: true, description: '文章ID' }], response: JSON.stringify({ code: 0, data: null }, null, 2) },
  ] },
  { name: '评论 (Comments)', description: '评论的 CRUD 操作', endpoints: [
    { method: 'GET', path: '/articles/:id/comments', description: '获取文章评论', params: [{ name: 'id', type: 'string', required: true, description: '文章ID' }], response: JSON.stringify({ code: 0, data: { list: [], total: 0 } }, null, 2) },
    { method: 'POST', path: '/comments', description: '创建评论', params: [{ name: 'articleId', type: 'string', required: true, description: '文章ID' }, { name: 'content', type: 'string', required: true, description: '评论内容' }], response: JSON.stringify({ code: 0, data: { id: '...' } }, null, 2) },
  ] },
  { name: '用户 (Users)', description: '用户资料和关注', endpoints: [
    { method: 'GET', path: '/users/:username/profile', description: '获取用户资料', params: [{ name: 'username', type: 'string', required: true, description: '用户名' }], response: JSON.stringify({ code: 0, data: { username: '...' } }, null, 2) },
    { method: 'POST', path: '/users/:id/follow', description: '关注用户', params: [{ name: 'id', type: 'string', required: true, description: '用户ID' }], response: JSON.stringify({ code: 0, data: null }, null, 2) },
  ] },
  { name: '搜索 (Search)', description: '全文搜索', endpoints: [
    { method: 'GET', path: '/search', description: '搜索文章', params: [{ name: 'q', type: 'string', required: true, description: '搜索关键词' }], response: JSON.stringify({ code: 0, data: { list: [], total: 0 } }, null, 2) },
  ] },
]
</script>

<style scoped lang="scss">
.api-docs { max-width: 900px; margin: 0 auto; }
.docs-header {
  margin-bottom: $spacing-xl;
  h1 { margin-bottom: $spacing-sm; }
  p { color: var(--el-text-color-secondary); font-size: 0.9rem; }
}
</style>
