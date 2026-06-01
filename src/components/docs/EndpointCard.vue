<template>
  <el-card class="endpoint-card" shadow="hover">
    <div class="endpoint-header" @click="expanded = !expanded">
      <el-tag :type="methodType" size="small" effect="dark" class="method-badge">{{ method }}</el-tag>
      <code class="path">{{ path }}</code>
      <el-icon class="arrow" :class="{ rotated: expanded }"><ArrowDown /></el-icon>
    </div>
    <p class="description">{{ description }}</p>
    <div v-if="expanded" class="endpoint-detail">
      <div v-if="params.length" class="params">
        <h4>{{ $t('docs.request') }}</h4>
        <el-table :data="params" size="small" border>
          <el-table-column prop="name" label="参数名" width="120" />
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="required" label="必填" width="80"><template #default="{ row }">{{ row.required ? '是' : '否' }}</template></el-table-column>
          <el-table-column prop="description" label="说明" />
        </el-table>
      </div>
      <div v-else class="no-params">{{ $t('docs.noParams') }}</div>
      <div class="response">
        <div class="response-header"><h4>{{ $t('docs.response') }}</h4><el-button text size="small" :icon="CopyDocument" @click="copyUrl">{{ $t('docs.copyUrl') }}</el-button></div>
        <pre class="response-json">{{ response }}</pre>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowDown, CopyDocument } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

interface Param { name: string; type: string; required: boolean; description: string }
const props = defineProps<{ method: string; path: string; description: string; params: Param[]; response: string }>()
const expanded = ref(false)
const methodType = computed(() => { const map: Record<string, string> = { GET: 'success', POST: 'primary', PUT: 'warning', DELETE: 'danger', PATCH: 'warning' }; return (map[props.method] || 'info') as '' | 'success' | 'warning' | 'danger' | 'primary' | 'info' })

function copyUrl() { const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api'; navigator.clipboard.writeText(`${baseUrl}${props.path}`); ElMessage.success('URL copied') }
</script>

<style scoped lang="scss">
.endpoint-card { margin-bottom: $spacing-sm; }
.endpoint-header { display: flex; align-items: center; gap: $spacing-sm; cursor: pointer; user-select: none; }
.method-badge { min-width: 60px; text-align: center; font-family: monospace; }
.path { font-family: monospace; font-size: 0.9rem; flex: 1; color: var(--el-text-color-regular); }
.arrow { transition: transform 0.2s; &.rotated { transform: rotate(180deg); } }
.description { color: var(--el-text-color-secondary); font-size: 0.9rem; margin: $spacing-xs 0; }
.endpoint-detail { margin-top: $spacing-md; }
.params, .response { margin-top: $spacing-md; h4 { margin-bottom: $spacing-xs; font-size: 0.9rem; } }
.no-params { color: var(--el-text-color-secondary); font-size: 0.85rem; }
.response-header { display: flex; justify-content: space-between; align-items: center; }
.response-json { background: var(--el-fill-color); padding: $spacing-md; border-radius: $border-radius; overflow-x: auto; font-size: 0.8rem; font-family: monospace; white-space: pre; }
</style>
