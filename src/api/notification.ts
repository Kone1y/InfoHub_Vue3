import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { Notification } from '@/types/notification'

export function getNotifications(params: { page?: number; pageSize?: number; type?: string }) { return request.get<ApiResponse<PaginatedData<Notification>>>('/notifications', { params }) }
export function getUnreadCount() { return request.get<ApiResponse<{ count: number }>>('/notifications/unread-count') }
export function markAsRead(id: string) { return request.put<ApiResponse<null>>(`/notifications/${id}/read`) }
export function markAllAsRead() { return request.put<ApiResponse<null>>('/notifications/read-all') }
