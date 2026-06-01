<template>
  <div class="settings-view">
    <h1>{{ $t('user.settings') }}</h1>
    <el-tabs>
      <el-tab-pane :label="$t('user.basicInfo')">
        <el-form :model="basicForm" label-width="100px" style="max-width: 500px;">
          <el-form-item :label="$t('user.changeAvatar')">
            <UserAvatar :src="basicForm.avatar" :name="basicForm.name" :size="64" editable @update:src="basicForm.avatar = $event" />
          </el-form-item>
          <el-form-item :label="$t('auth.username')">
            <el-input v-model="basicForm.name" />
          </el-form-item>
          <el-form-item :label="$t('user.bio')">
            <el-input v-model="basicForm.bio" type="textarea" :rows="3" />
          </el-form-item>
          <el-form-item :label="$t('auth.email')">
            <el-input v-model="basicForm.email" disabled />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="saving" @click="saveBasic">{{ $t('common.save') }}</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane :label="$t('user.changePassword')">
        <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" label-width="120px" style="max-width: 500px;">
          <el-form-item :label="$t('user.currentPassword')" prop="oldPassword">
            <el-input v-model="pwdForm.oldPassword" type="password" show-password />
          </el-form-item>
          <el-form-item :label="$t('user.newPassword')" prop="newPassword">
            <el-input v-model="pwdForm.newPassword" type="password" show-password />
          </el-form-item>
          <el-form-item :label="$t('user.confirmNewPassword')" prop="confirmPassword">
            <el-input v-model="pwdForm.confirmPassword" type="password" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="changingPwd" @click="savePassword">{{ $t('common.save') }}</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { updateProfile, changePassword } from '@/api/user'
import UserAvatar from '@/components/user/UserAvatar.vue'

const { t } = useI18n()
const authStore = useAuthStore()
const saving = ref(false)
const changingPwd = ref(false)
const pwdFormRef = ref<FormInstance>()

const basicForm = reactive({ name: '', bio: '', avatar: '', email: '' })
const pwdForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

const validateConfirm = (_rule: unknown, value: string, cb: (err?: Error) => void) => {
  if (value !== pwdForm.newPassword) cb(new Error(t('auth.validation.passwordMismatch')))
  else cb()
}

const pwdRules: FormRules = {
  oldPassword: [{ required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' }],
  newPassword: [{ required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' }, { min: 6, message: () => t('auth.validation.passwordMin'), trigger: 'blur' }],
  confirmPassword: [{ required: true, message: () => t('auth.validation.passwordRequired'), trigger: 'blur' }, { validator: validateConfirm, trigger: 'blur' }],
}

onMounted(() => {
  if (authStore.user) {
    basicForm.name = authStore.user.username
    basicForm.avatar = authStore.user.avatar
    basicForm.email = authStore.user.email
  }
})

async function saveBasic() {
  saving.value = true
  try {
    await updateProfile({ name: basicForm.name, bio: basicForm.bio, avatar: basicForm.avatar })
    if (authStore.user) { authStore.user.username = basicForm.name; authStore.user.avatar = basicForm.avatar }
    ElMessage.success(t('user.saveSuccess'))
  } catch { ElMessage.error(t('common.error')) }
  finally { saving.value = false }
}

async function savePassword() {
  const valid = await pwdFormRef.value?.validate().catch(() => false)
  if (!valid) return
  changingPwd.value = true
  try {
    await changePassword(pwdForm.oldPassword, pwdForm.newPassword)
    ElMessage.success(t('user.saveSuccess'))
    pwdForm.oldPassword = ''; pwdForm.newPassword = ''; pwdForm.confirmPassword = ''
  } catch { ElMessage.error(t('common.error')) }
  finally { changingPwd.value = false }
}
</script>

<style scoped lang="scss">
.settings-view { max-width: 800px; margin: 0 auto; h1 { margin-bottom: $spacing-lg; } }
</style>
