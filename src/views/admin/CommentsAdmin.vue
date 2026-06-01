<template>
  <div class="admin-comments">
    <div class="toolbar">
      <el-select v-model="statusFilter" clearable placeholder="状态" @change="loadData">
        <el-option label="待审核" value="pending" /><el-option label="已通过" value="approved" /><el-option label="垃圾" value="spam" />
      </el-select>
    </div>
    <el-table :data="comments" v-loading="loading">
      <el-table-column prop="content" label="内容" min-width="250" show-overflow-tooltip />
      <el-table-column prop="authorName" label="作者" width="100" />
      <el-table-column prop="articleTitle" label="文章" min-width="150" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100"><template #default="{ row }"><el-tag :type="row.status === 'approved' ? 'success' : row.status === 'spam' ? 'danger' : 'warning'" size="small">{{ row.status }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="200" fixed="right"><template #default="{ row }"><el-button v-if="row.status !== 'approved'" text size="small" type="success" @click="handleModerate(row.id, 'approve')">通过</el-button><el-button v-if="row.status !== 'spam'" text size="small" @click="handleModerate(row.id, 'spam')">垃圾</el-button><el-button text size="small" type="danger" @click="handleModerate(row.id, 'delete')">删除</el-button></template></el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :total="total" :page-size="pageSize" layout="total, prev, pager, next" @current-change="loadData" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getAdminComments, moderateComment } from '@/api/admin'
import type { CommentAdminItem } from '@/api/admin'

const comments = ref<CommentAdminItem[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const total = ref(0)
const statusFilter = ref('')

async function loadData() {
  loading.value = true
  try { const res = await getAdminComments({ page: page.value, pageSize, status: statusFilter.value || undefined }); comments.value = res.data.data.list; total.value = res.data.data.total }
  finally { loading.value = false }
}

async function handleModerate(id: string, action: string) { await moderateComment(id, action); await loadData() }
onMounted(loadData)
</script>

<style scoped lang="scss">
.admin-comments .toolbar { display: flex; gap: $spacing-sm; margin-bottom: $spacing-md; }
</style>
