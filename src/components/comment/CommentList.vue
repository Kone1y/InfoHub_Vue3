<template>
  <div class="comment-list">
    <div class="list-header">
      <h3>{{ $t('comment.commentCount', { count: commentStore.total }) }}</h3>
      <el-radio-group v-model="sort" size="small" @change="loadComments">
        <el-radio-button value="newest">{{ $t('comment.sortNewest') }}</el-radio-button>
        <el-radio-button value="popular">{{ $t('comment.sortPopular') }}</el-radio-button>
      </el-radio-group>
    </div>
    <CommentForm :article-id="articleId" />
    <el-skeleton v-if="commentStore.loading" :count="3" animated />
    <el-empty v-else-if="commentStore.comments.length === 0" :description="$t('comment.noComments')" />
    <CommentItem v-for="comment in commentStore.comments" :key="comment.id" :comment="comment" :article-id="articleId" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCommentStore } from '@/stores/comment'
import CommentForm from './CommentForm.vue'
import CommentItem from './CommentItem.vue'

const props = defineProps<{ articleId: string }>()
const commentStore = useCommentStore()
const sort = ref('newest')

async function loadComments() { await commentStore.fetchComments(props.articleId, sort.value) }
onMounted(loadComments)
</script>

<style scoped lang="scss">
.comment-list { max-width: 800px; margin: 0 auto; }
.list-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: $spacing-lg; h3 { margin: 0; } }
</style>
