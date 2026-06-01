import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Comment } from '@/types/comment'
import * as commentApi from '@/api/comment'

export const useCommentStore = defineStore('comment', () => {
  const comments = ref<Comment[]>([])
  const total = ref(0)
  const loading = ref(false)

  async function fetchComments(articleId: string, sort = 'newest') {
    loading.value = true
    try {
      const res = await commentApi.getComments(articleId, { sort })
      comments.value = res.data.data.list
      total.value = res.data.data.total
    } finally {
      loading.value = false
    }
  }

  async function addComment(articleId: string, content: string, parentId?: string) {
    const res = await commentApi.createComment({ articleId, content, parentId })
    comments.value.unshift(res.data.data)
    total.value++
  }

  async function removeComment(commentId: string) {
    await commentApi.deleteComment(commentId)
    function removeFromList(list: Comment[]): Comment[] {
      return list.filter((c) => c.id !== commentId).map((c) => ({ ...c, replies: removeFromList(c.replies) }))
    }
    comments.value = removeFromList(comments.value)
    total.value--
  }

  function toggleCommentLike(commentId: string) {
    function toggle(list: Comment[]): Comment[] {
      return list.map((c) => {
        if (c.id === commentId) { const isLiked = !c.isLiked; return { ...c, isLiked, likeCount: c.likeCount + (isLiked ? 1 : -1) } }
        return { ...c, replies: toggle(c.replies) }
      })
    }
    comments.value = toggle(comments.value)
    commentApi.likeComment(commentId).catch(() => { comments.value = toggle(comments.value) })
  }

  return { comments, total, loading, fetchComments, addComment, removeComment, toggleCommentLike }
})
