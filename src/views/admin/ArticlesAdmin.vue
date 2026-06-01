<template>
  <div class="admin-articles">
    <div class="toolbar">
      <el-input v-model="keyword" :placeholder="$t('common.search')" clearable style="width:200px" @clear="loadData" @keyup.enter="loadData" />
      <el-select v-model="statusFilter" clearable :placeholder="$t('admin.status.published')" @change="loadData">
        <el-option label="已发布" value="published" /><el-option label="草稿" value="draft" /><el-option label="待审核" value="pending" />
      </el-select>
      <el-button type="danger" :disabled="!selected.length" @click="handleBulkDelete">{{ $t('admin.actions.bulkDelete') }}</el-button>
    </div>
    <el-table :data="articles" v-loading="loading" @selection-change="val => selected = val.map((r: any) => r.id)">
      <el-table-column type="selection" width="50" />
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="authorName" label="作者" width="100" />
      <el-table-column prop="category" label="分类" width="100" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }"><el-tag :type="statusType(row.status)" size="small">{{ $t(`admin.status.${row.status}`) }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="createdAt" label="日期" width="120"><template #default="{ row }">{{ formatDate(row.createdAt) }}</template></el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button text size="small" @click="$router.push(`/editor/${row.id}/edit`)">{{ $t('admin.actions.edit') }}</el-button>
          <el-button text size="small" @click="handleToggleStatus(row)">{{ row.status === 'published' ? $t('admin.actions.unpublish') : $t('admin.actions.publish') }}</el-button>
          <el-button text size="small" type="danger" @click="handleDelete(row.id)">{{ $t('admin.actions.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :total="total" :page-size="pageSize" layout="total, prev, pager, next" @current-change="loadData" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAdminArticles, toggleArticleStatus, bulkDeleteArticles } from '@/api/admin'
import type { ArticleAdminItem } from '@/api/admin'
import { formatDate } from '@/utils/format'

const articles = ref<ArticleAdminItem[]>([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10
const total = ref(0)
const keyword = ref('')
const statusFilter = ref('')
const selected = ref<string[]>([])

function statusType(status: string) { return status === 'published' ? 'success' : status === 'pending' ? 'warning' : 'info' as const }

async function loadData() {
  loading.value = true
  try { const res = await getAdminArticles({ page: page.value, pageSize, status: statusFilter.value || undefined, keyword: keyword.value || undefined }); articles.value = res.data.data.list; total.value = res.data.data.total }
  finally { loading.value = false }
}

async function handleToggleStatus(row: ArticleAdminItem) { await toggleArticleStatus(row.id, row.status === 'published' ? 'draft' : 'published'); await loadData() }
async function handleDelete(id: string) { await ElMessageBox.confirm('确定删除？'); await toggleArticleStatus(id, 'deleted'); await loadData() }
async function handleBulkDelete() { await ElMessageBox.confirm(`确定删除 ${selected.value.length} 篇文章？`); await bulkDeleteArticles(selected.value); selected.value = []; await loadData() }

onMounted(loadData)
</script>

<style scoped lang="scss">
.admin-articles .toolbar { display: flex; gap: $spacing-sm; margin-bottom: $spacing-md; align-items: center; }
</style>
