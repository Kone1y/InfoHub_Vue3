import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { Comment, CommentCreatePayload } from '@/types/comment'

export function getComments(articleId: string, params?: { sort?: string; page?: number; pageSize?: number }) {
  return request.get<ApiResponse<PaginatedData<Comment>>>(`/articles/${articleId}/comments`, { params })
}

export function createComment(data: CommentCreatePayload) {
  return request.post<ApiResponse<Comment>>('/comments', data)
}

export function deleteComment(commentId: string) {
  return request.delete<ApiResponse<null>>(`/comments/${commentId}`)
}

export function likeComment(commentId: string) {
  return request.post<ApiResponse<null>>(`/comments/${commentId}/like`)
}

export function unlikeComment(commentId: string) {
  return request.delete<ApiResponse<null>>(`/comments/${commentId}/like`)
}

export function likeArticle(articleId: string) {
  return request.post<ApiResponse<null>>(`/articles/${articleId}/like`)
}

export function unlikeArticle(articleId: string) {
  return request.delete<ApiResponse<null>>(`/articles/${articleId}/like`)
}
