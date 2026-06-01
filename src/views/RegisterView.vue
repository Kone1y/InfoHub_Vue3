<template>
  <div class="register-view">
    <el-card class="register-card">
      <h2>{{ $t('auth.register') }}</h2>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="handleRegister">
        <el-form-item prop="username">
          <el-input v-model="form.username" :placeholder="$t('auth.username')" prefix-icon="User" size="large" />
        </el-form-item>
        <el-form-item prop="email">
          <el-input v-model="form.email" :placeholder="$t('auth.email')" prefix-icon="Message" size="large" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" :placeholder="$t('auth.password')" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" :placeholder="$t('auth.confirmPassword')" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <el-form-item prop="captcha">
          <CaptchaInput v-model="form.captcha" ref="captchaRef" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" native-type="submit" class="register-btn">
            {{ $t('auth.register') }}
          </el-button>
        </el-form-item>
      </el-form>
      <p class="switch-link">
        {{ $t('auth.hasAccount') }}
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
import { useRouter } from 'vue-router'
import { register } from '@/api/auth'
import CaptchaInput from '@/components/auth/CaptchaInput.vue'

const { t } = useI18n()
const router = useRouter()
const formRef = ref<FormInstance>()
const captchaRef = ref<InstanceType<typeof CaptchaInput>>()
const loading = ref(false)

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  captcha: '',
})

const validateConfirmPassword = (_rule: unknown, value: string, callback: (err?: Error) => void) => {
  if (value !== form.password) {
    callback(new Error(t('auth.validation.passwordMismatch')))
  } else {
    callback()
  }
}

const rules: FormRules = {
  username: [
    { required: true, message: () => t('auth.validation.usernameRequired'), trigger: 'blur' },
    { min: 2, max: 20, message: () => t('auth.validation.usernameMin'), trigger: 'blur' },
  ],
  email: [
    { required: true, message: () => t('auth.validation.emailRequired'), trigger: 'blur' },
    { type: 'email', message: () => t('auth.validation.emailInvalid'), trigger: 'blur' },
  ],
  password: [
    { required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' },
    { min: 6, message: () => t('auth.validation.passwordMin'), trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
  captcha: [
    { required: true, message: () => t('auth.validation.captchaRequired'), trigger: 'blur' },
  ],
}

async function handleRegister() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await register({
      username: form.username,
      email: form.email,
      password: form.password,
      confirmPassword: form.confirmPassword,
      captcha: form.captcha,
    })
    ElMessage.success(t('auth.registerSuccess'))
    router.push('/login')
  } catch {
    ElMessage.error(t('auth.errors.registerFailed'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.register-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - var(--app-header-height) - 80px);
  padding: $spacing-lg;
}

.register-card {
  width: 100%;
  max-width: 420px;

  h2 { text-align: center; margin-bottom: $spacing-lg; }
}

.register-btn { width: 100%; }

.switch-link {
  text-align: center;
  margin-top: $spacing-md;
  font-size: 0.9rem;
  color: var(--el-text-color-secondary);
}
</style>
