<template>
  <div class="history-view">
    <div class="history-header">
      <h1>{{ $t('user.history') }}</h1>
      <el-button v-if="userStore.history.length > 0" type="danger" text @click="handleClear">{{ $t('user.clearHistory') }}</el-button>
    </div>
    <el-skeleton v-if="loading" :count="3" animated />
    <el-empty v-else-if="userStore.history.length === 0" :description="$t('user.noHistory')" />
    <template v-else>
      <div class="history-list">
        <el-card v-for="item in userStore.history" :key="item.id" class="history-item" shadow="hover" @click="$router.push(`/article/${item.articleId}`)">
          <h3>{{ item.title }}</h3><p>{{ item.excerpt }}</p><span class="read-at">{{ formatRelativeTime(item.readAt) }}</span>
        </el-card>
      </div>
      <el-pagination v-model:current-page="page" :total="userStore.historyTotal" :page-size="pageSize" layout="prev, pager, next" @current-change="loadHistory" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/user'
import { clearHistory } from '@/api/user'
import { formatRelativeTime } from '@/utils/format'

const { t } = useI18n()
const userStore = useUserStore()
const loading = ref(true)
const page = ref(1)
const pageSize = 10

async function loadHistory() {
  loading.value = true
  try { await userStore.fetchHistory(page.value, pageSize) }
  finally { loading.value = false }
}

async function handleClear() {
  await ElMessageBox.confirm(t('user.clearHistoryConfirm'))
  await clearHistory()
  userStore.history = []; userStore.historyTotal = 0
  ElMessage.success(t('common.success'))
}

onMounted(loadHistory)
</script>

<style scoped lang="scss">
.history-view { max-width: 800px; margin: 0 auto; }
.history-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: $spacing-lg; h1 { margin: 0; } }
.history-list { display: flex; flex-direction: column; gap: $spacing-sm; }
.history-item {
  cursor: pointer;
  h3 { margin-bottom: 4px; }
  p { color: var(--el-text-color-secondary); font-size: 0.9rem; margin-bottom: 4px; }
  .read-at { font-size: 0.8rem; color: var(--el-text-color-secondary); }
}
</style>
