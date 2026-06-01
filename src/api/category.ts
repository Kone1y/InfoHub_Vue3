import request from './request'
import type { ApiResponse } from '@/types/api'
import type { Category } from '@/types/article'

export function getCategories() {
  return request.get<ApiResponse<Category[]>>('/categories')
}

export function getCategory(slug: string) {
  return request.get<ApiResponse<Category>>(`/categories/${slug}`)
}

export function createCategory(data: { name: string; slug: string; description: string; parentId?: string }) {
  return request.post<ApiResponse<Category>>('/categories', data)
}

export function updateCategory(id: string, data: Partial<{ name: string; slug: string; description: string }>) {
  return request.put<ApiResponse<Category>>(`/categories/${id}`, data)
}

export function deleteCategory(id: string) {
  return request.delete<ApiResponse<null>>(`/categories/${id}`)
}
