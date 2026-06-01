<template>
  <div class="forgot-view">
    <el-card class="forgot-card">
      <h2>{{ $t('auth.resetPassword') }}</h2>
      <p class="description">{{ $t('auth.sendResetLink') }}</p>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleSubmit">
        <el-form-item prop="email">
          <el-input v-model="form.email" :placeholder="$t('auth.email')" prefix-icon="Message" size="large" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" native-type="submit" class="submit-btn">
            {{ $t('auth.sendResetLink') }}
          </el-button>
        </el-form-item>
      </el-form>
      <p class="switch-link">
        <router-link to="/login">{{ $t('auth.goLogin') }}</router-link>
      </p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { forgotPassword } from '@/api/auth'

const { t } = useI18n()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({ email: '' })

const rules: FormRules = {
  email: [
    { required: true, message: () => t('auth.validation.emailRequired'), trigger: 'blur' },
    { type: 'email', message: () => t('auth.validation.emailInvalid'), trigger: 'blur' },
  ],
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await forgotPassword({ email: form.email })
    ElMessage.success(t('auth.resetEmailSent'))
  } catch {
    ElMessage.error(t('auth.errors.registerFailed'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.forgot-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - var(--app-header-height) - 80px);
  padding: $spacing-lg;
}

.forgot-card {
  width: 100%;
  max-width: 420px;
  text-align: center;

  h2 { margin-bottom: $spacing-sm; }
  .description { color: var(--el-text-color-secondary); margin-bottom: $spacing-lg; }
}

.submit-btn { width: 100%; }
.switch-link { margin-top: $spacing-md; }
</style>
