import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { SearchResult } from '@/types/comment'

export function search(params: { q: string; page?: number; pageSize?: number; category?: string; sort?: string }) {
  return request.get<ApiResponse<PaginatedData<SearchResult>>>('/search', { params })
}

export function getSuggestions(q: string) {
  return request.get<ApiResponse<string[]>>('/search/suggestions', { params: { q } })
}
