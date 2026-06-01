import request from './request'
import type { ApiResponse } from '@/types/api'
import type { Tag } from '@/types/article'

export function getTags() {
  return request.get<ApiResponse<Tag[]>>('/tags')
}

export function getTag(slug: string) {
  return request.get<ApiResponse<Tag>>(`/tags/${slug}`)
}

export function createTag(data: { name: string; slug: string }) {
  return request.post<ApiResponse<Tag>>('/tags', data)
}

export function deleteTag(id: string) {
  return request.delete<ApiResponse<null>>(`/tags/${id}`)
}
