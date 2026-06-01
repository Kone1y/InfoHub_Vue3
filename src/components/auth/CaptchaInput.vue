<template>
  <div class="captcha-input">
    <el-input
      :model-value="modelValue"
      :placeholder="$t('auth.captchaPlaceholder')"
      @update:model-value="$emit('update:modelValue', $event)"
    >
      <template #append>
        <img
          v-if="captchaImage"
          :src="captchaImage"
          :alt="$t('auth.captcha')"
          class="captcha-image"
          @click="refreshCaptcha"
        />
        <el-button v-else :loading="loading" link @click="refreshCaptcha">
          {{ $t('auth.refreshCaptcha') }}
        </el-button>
      </template>
    </el-input>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getCaptcha } from '@/api/auth'

defineProps<{
  modelValue: string
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()

const captchaImage = ref('')
const captchaId = ref('')
const loading = ref(false)

async function refreshCaptcha() {
  loading.value = true
  try {
    const res = await getCaptcha()
    captchaImage.value = res.data.data.captchaImage
    captchaId.value = res.data.data.captchaId
  } finally {
    loading.value = false
  }
}

onMounted(refreshCaptcha)

defineExpose({ captchaId })
</script>

<style scoped lang="scss">
.captcha-image {
  height: 32px;
  cursor: pointer;
  border-radius: $border-radius-sm;
}
</style>
