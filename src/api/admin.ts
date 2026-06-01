import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'

export interface DashboardStats {
  totalArticles: number
  totalUsers: number
  totalComments: number
  todayViews: number
}

export interface ArticleAdminItem {
  id: string
  title: string
  authorName: string
  category: string
  status: string
  createdAt: string
}

export interface UserAdminItem {
  id: string
  username: string
  email: string
  avatar: string
  roles: string[]
  status: string
  createdAt: string
}

export interface CommentAdminItem {
  id: string
  content: string
  authorName: string
  articleTitle: string
  status: string
  createdAt: string
}

export interface SiteSettings {
  siteName: string
  siteDescription: string
  siteLogo: string
  paginationSize: number
  autoApprove: boolean
  maxCommentDepth: number
  smtpHost: string
  smtpPort: number
  smtpUser: string
  smtpPass: string
}

export function getDashboardStats() { return request.get<ApiResponse<DashboardStats>>('/admin/stats') }
export function getAdminArticles(params: { page: number; pageSize: number; status?: string; keyword?: string }) { return request.get<ApiResponse<PaginatedData<ArticleAdminItem>>>('/admin/articles', { params }) }
export function toggleArticleStatus(id: string, status: string) { return request.put<ApiResponse<null>>(`/admin/articles/${id}/status`, { status }) }
export function bulkDeleteArticles(ids: string[]) { return request.post<ApiResponse<null>>('/admin/articles/bulk-delete', { ids }) }
export function getAdminUsers(params: { page: number; pageSize: number; role?: string; keyword?: string }) { return request.get<ApiResponse<PaginatedData<UserAdminItem>>>('/admin/users', { params }) }
export function toggleUserStatus(id: string, status: string) { return request.put<ApiResponse<null>>(`/admin/users/${id}/status`, { status }) }
export function getAdminComments(params: { page: number; pageSize: number; status?: string }) { return request.get<ApiResponse<PaginatedData<CommentAdminItem>>>('/admin/comments', { params }) }
export function moderateComment(id: string, action: string) { return request.put<ApiResponse<null>>(`/admin/comments/${id}/moderate`, { action }) }
export function getSiteSettings() { return request.get<ApiResponse<SiteSettings>>('/admin/settings') }
export function updateSiteSettings(data: Partial<SiteSettings>) { return request.put<ApiResponse<SiteSettings>>('/admin/settings', data) }
export function getAnalytics(params: { startDate: string; endDate: string }) { return request.get<ApiResponse<{ views: Array<{ date: string; count: number }>; registrations: Array<{ date: string; count: number }>; categories: Array<{ name: string; count: number }> }>>('/admin/analytics', { params }) }
export function getTopArticles(limit = 10) { return request.get<ApiResponse<Array<{ title: string; views: number; likes: number; comments: number }>>>('/admin/analytics/top-articles', { params: { limit } }) }
export function getTopTags(limit = 20) { return request.get<ApiResponse<Array<{ name: string; count: number }>>>('/admin/analytics/top-tags', { params: { limit } }) }
