<template>
  <div class="login-view">
    <el-card class="login-card">
      <h2>{{ $t('auth.login') }}</h2>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleLogin">
        <el-form-item prop="email">
          <el-input v-model="form.email" :placeholder="$t('auth.email')" prefix-icon="Message" size="large" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" :placeholder="$t('auth.password')" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <el-form-item>
          <div class="form-extra">
            <el-checkbox v-model="form.remember">{{ $t('auth.rememberMe') }}</el-checkbox>
            <router-link to="/forgot-password">{{ $t('auth.forgotPassword') }}</router-link>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" native-type="submit" class="login-btn">
            {{ $t('auth.login') }}
          </el-button>
        </el-form-item>
      </el-form>
      <OAuthButtons />
      <p class="switch-link">
        {{ $t('auth.noAccount') }}
        <router-link to="/register">{{ $t('auth.goRegister') }}</router-link>
      </p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import OAuthButtons from '@/components/auth/OAuthButtons.vue'
import { useAuth } from '@/composables/useAuth'

const { t } = useI18n()
const { login } = useAuth()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  email: '',
  password: '',
  remember: false,
})

const rules: FormRules = {
  email: [
    { required: true, message: () => t('auth.validation.emailRequired'), trigger: 'blur' },
    { type: 'email', message: () => t('auth.validation.emailInvalid'), trigger: 'blur' },
  ],
  password: [
    { required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' },
    { min: 6, message: () => t('auth.validation.passwordMin'), trigger: 'blur' },
  ],
}

async function handleLogin() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await login({ email: form.email, password: form.password, remember: form.remember })
    ElMessage.success(t('auth.loginSuccess'))
  } catch {
    ElMessage.error(t('auth.errors.loginFailed'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.login-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - var(--app-header-height) - 80px);
  padding: $spacing-lg;
}

.login-card {
  width: 100%;
  max-width: 420px;

  h2 { text-align: center; margin-bottom: $spacing-lg; }
}

.form-extra {
  display: flex;
  justify-content: space-between;
  width: 100%;
  align-items: center;

  a { font-size: 0.85rem; }
}

.login-btn {
  width: 100%;
}

.switch-link {
  text-align: center;
  margin-top: $spacing-md;
  font-size: 0.9rem;
  color: var(--el-text-color-secondary);
}
</style>
