import request from './request'
import type { ApiResponse } from '@/types/api'
import type { MediaFile } from '@/types/media'

export function getMediaFiles(params: { page?: number; pageSize?: number; type?: string; keyword?: string }) {
  return request.get<ApiResponse<{ list: MediaFile[]; total: number }>>('/media', { params })
}

export function uploadFile(file: File, onProgress?: (percent: number) => void) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<ApiResponse<MediaFile>>('/media/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress(e) { if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100)) },
  })
}

export function deleteMediaFile(id: string) { return request.delete<ApiResponse<null>>(`/media/${id}`) }
export function bulkDeleteMedia(ids: string[]) { return request.post<ApiResponse<null>>('/media/bulk-delete', { ids }) }
export function getMediaFile(id: string) { return request.get<ApiResponse<MediaFile>>(`/media/${id}`) }
