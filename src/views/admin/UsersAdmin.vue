<template>
  <div class="admin-users">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索用户" clearable style="width: 200px" @clear="loadData" @keyup.enter="loadData" />
      <el-select v-model="roleFilter" clearable placeholder="角色" @change="loadData">
        <el-option label="管理员" value="admin" /><el-option label="编辑" value="editor" /><el-option label="用户" value="user" />
      </el-select>
    </div>
    <el-table :data="users" v-loading="loading">
      <el-table-column label="用户" min-width="200"><template #default="{ row }"><div style="display:flex;align-items:center;gap:8px"><el-avatar :size="32" :src="row.avatar">{{ row.username.charAt(0) }}</el-avatar><div><div>{{ row.username }}</div><div style="font-size:0.8rem;color:var(--el-text-color-secondary)">{{ row.email }}</div></div></div></template></el-table-column>
      <el-table-column label="角色" width="150"><template #default="{ row }"><el-tag v-for="role in row.roles" :key="role" :type="role === 'admin' ? 'danger' : role === 'editor' ? 'warning' : 'info'" size="small" style="margin-right:4px">{{ role }}</el-tag></template></el-table-column>
      <el-table-column label="状态" width="100"><template #default="{ row }"><el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">{{ row.status }}</el-tag></template></el-table-column>
      <el-table-column prop="createdAt" label="注册日期" width="120"><template #default="{ row }">{{ formatDate(row.createdAt) }}</template></el-table-column>
      <el-table-column label="操作" width="120" fixed="right"><template #default="{ row }"><el-button text size="small" @click="handleToggleBan(row)">{{ row.status === 'active' ? '封禁' : '解封' }}</el-button></template></el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :total="total" :page-size="pageSize" layout="total, prev, pager, next" @current-change="loadData" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getAdminUsers, toggleUserStatus } from '@/api/admin'
import type { UserAdminItem } from '@/api/admin'
import { formatDate } from '@/utils/format'

const users = ref<UserAdminItem[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const total = ref(0)
const keyword = ref('')
const roleFilter = ref('')

async function loadData() {
  loading.value = true
  try { const res = await getAdminUsers({ page: page.value, pageSize, role: roleFilter.value || undefined, keyword: keyword.value || undefined }); users.value = res.data.data.list; total.value = res.data.data.total }
  finally { loading.value = false }
}

async function handleToggleBan(row: UserAdminItem) { await toggleUserStatus(row.id, row.status === 'active' ? 'banned' : 'active'); await loadData() }
onMounted(loadData)
</script>

<style scoped lang="scss">
.admin-users .toolbar { display: flex; gap: $spacing-sm; margin-bottom: $spacing-md; }
</style>
