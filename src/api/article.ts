import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { Article, ArticleCreatePayload, ArticleUpdatePayload } from '@/types/article'

export function getArticles(params: { page: number; pageSize: number; category?: string; sort?: string }) {
  return request.get<ApiResponse<PaginatedData<Article>>>('/articles', { params })
}

export function getArticle(idOrSlug: string) {
  return request.get<ApiResponse<Article>>(`/articles/${idOrSlug}`)
}

export function createArticle(data: ArticleCreatePayload) {
  return request.post<ApiResponse<Article>>('/articles', data)
}

export function updateArticle(id: string, data: ArticleUpdatePayload) {
  return request.put<ApiResponse<Article>>(`/articles/${id}`, data)
}

export function deleteArticle(id: string) {
  return request.delete<ApiResponse<null>>(`/articles/${id}`)
}

export function getAdjacentArticles(id: string) {
  return request.get<ApiResponse<{ prev: Article | null; next: Article | null }>>(`/articles/${id}/adjacent`)
}
