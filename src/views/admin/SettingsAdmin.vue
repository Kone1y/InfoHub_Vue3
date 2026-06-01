<template>
  <div class="settings-admin">
    <el-tabs v-model="activeTab">
      <el-tab-pane :label="$t('admin.settingsTab.basic')">
        <el-form :model="form" label-width="140px" style="max-width:500px">
          <el-form-item :label="$t('admin.settingsField.siteName')"><el-input v-model="form.siteName" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.siteDescription')"><el-input v-model="form.siteDescription" type="textarea" :rows="2" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.paginationSize')"><el-input-number v-model="form.paginationSize" :min="5" :max="50" /></el-form-item>
          <el-form-item><el-button type="primary" :loading="saving" @click="save">{{ $t('common.save') }}</el-button></el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane :label="$t('admin.settingsTab.comment')">
        <el-form :model="form" label-width="160px" style="max-width:500px">
          <el-form-item :label="$t('admin.settingsField.autoApprove')"><el-switch v-model="form.autoApprove" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.maxCommentDepth')"><el-input-number v-model="form.maxCommentDepth" :min="1" :max="10" /></el-form-item>
          <el-form-item><el-button type="primary" :loading="saving" @click="save">{{ $t('common.save') }}</el-button></el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane :label="$t('admin.settingsTab.email')">
        <el-form :model="form" label-width="140px" style="max-width:500px">
          <el-form-item :label="$t('admin.settingsField.smtpHost')"><el-input v-model="form.smtpHost" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.smtpPort')"><el-input-number v-model="form.smtpPort" :min="1" :max="65535" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.smtpUser')"><el-input v-model="form.smtpUser" /></el-form-item>
          <el-form-item :label="$t('admin.settingsField.smtpPass')"><el-input v-model="form.smtpPass" type="password" show-password /></el-form-item>
          <el-form-item><el-button type="primary" :loading="saving" @click="save">{{ $t('common.save') }}</el-button></el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAdminStore } from '@/stores/admin'

const adminStore = useAdminStore()
const activeTab = ref('basic')
const saving = ref(false)
const form = reactive({ ...adminStore.settings })

async function save() {
  saving.value = true
  try { await adminStore.saveSettings(form); ElMessage.success('保存成功') }
  catch { ElMessage.error('保存失败') }
  finally { saving.value = false }
}

onMounted(() => adminStore.fetchSettings())
</script>

<style scoped lang="scss">
.settings-admin { padding: $spacing-md; }
</style>
