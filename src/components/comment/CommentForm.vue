<template>
  <div class="comment-form">
    <el-input v-model="content" type="textarea" :rows="3" :placeholder="replyTo ? $t('comment.replyTo', { name: replyTo }) : $t('comment.writeComment')" @keydown.ctrl.enter="submit" />
    <div class="form-actions">
      <el-button v-if="replyTo" size="small" @click="$emit('cancelReply')">{{ $t('comment.cancelReply') }}</el-button>
      <el-button type="primary" size="small" :loading="submitting" :disabled="!content.trim()" @click="submit">{{ $t('comment.submit') }}</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCommentStore } from '@/stores/comment'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ articleId: string; replyTo?: string; parentId?: string }>()
const emit = defineEmits<{ 'cancelReply': [] }>()

const { t } = useI18n()
const authStore = useAuthStore()
const commentStore = useCommentStore()
const content = ref('')
const submitting = ref(false)

async function submit() {
  if (!authStore.isLoggedIn) { ElMessage.warning(t('comment.loginToComment')); return }
  submitting.value = true
  try { await commentStore.addComment(props.articleId, content.value, props.parentId); content.value = ''; emit('cancelReply'); ElMessage.success(t('common.success')) }
  catch { ElMessage.error(t('common.error')) }
  finally { submitting.value = false }
}
</script>

<style scoped lang="scss">
.comment-form { margin-bottom: $spacing-lg; }
.form-actions { display: flex; justify-content: flex-end; gap: $spacing-sm; margin-top: $spacing-sm; }
</style>
