<template>
  <div class="comment-item">
    <el-avatar :size="36" :src="comment.authorAvatar">{{ comment.authorName.charAt(0) }}</el-avatar>
    <div class="comment-body">
      <div class="comment-header"><span class="author">{{ comment.authorName }}</span><span class="date">{{ formatRelativeTime(comment.createdAt) }}</span></div>
      <p class="content">{{ comment.content }}</p>
      <div class="comment-actions">
        <LikeButton :liked="comment.isLiked" :count="comment.likeCount" @toggle="commentStore.toggleCommentLike(comment.id)" />
        <el-button text size="small" @click="replyTo = comment.id">{{ $t('comment.reply') }}</el-button>
        <el-button v-if="canDelete" text size="small" type="danger" @click="handleDelete">{{ $t('comment.delete') }}</el-button>
      </div>
      <CommentForm v-if="replyTo === comment.id" :article-id="articleId" :parent-id="comment.id" :reply-to="comment.authorName" @cancel-reply="replyTo = null" />
      <div v-if="comment.replies?.length" class="replies">
        <CommentItem v-for="reply in comment.replies" :key="reply.id" :comment="reply" :article-id="articleId" :depth="depth + 1" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCommentStore } from '@/stores/comment'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { formatRelativeTime } from '@/utils/format'
import LikeButton from '@/components/common/LikeButton.vue'
import CommentForm from './CommentForm.vue'
import type { Comment } from '@/types/comment'

const props = withDefaults(defineProps<{ comment: Comment; articleId: string; depth?: number }>(), { depth: 0 })
const { t } = useI18n()
const authStore = useAuthStore()
const commentStore = useCommentStore()
const replyTo = ref<string | null>(null)

const canDelete = computed(() => authStore.isAdmin || authStore.user?.id === props.comment.authorId)

async function handleDelete() {
  await ElMessageBox.confirm(t('comment.deleteConfirm'))
  await commentStore.removeComment(props.comment.id)
  ElMessage.success(t('common.success'))
}
</script>

<style scoped lang="scss">
.comment-item { display: flex; gap: $spacing-sm; margin-bottom: $spacing-md; }
.comment-body { flex: 1; }
.comment-header {
  display: flex; gap: $spacing-sm; align-items: center; margin-bottom: $spacing-xs;
  .author { font-weight: 500; }
  .date { font-size: 0.8rem; color: var(--el-text-color-secondary); }
}
.content { line-height: 1.6; margin-bottom: $spacing-xs; }
.comment-actions { display: flex; gap: $spacing-xs; align-items: center; }
.replies { margin-left: $spacing-lg; margin-top: $spacing-sm; padding-left: $spacing-md; border-left: 2px solid var(--el-border-color); }
</style>
