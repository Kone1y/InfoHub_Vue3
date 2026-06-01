import request from './request'
import type { ApiResponse, PaginatedData } from '@/types/api'
import type { UserProfile, UserSettings, FollowUser, FavoriteArticle, HistoryItem } from '@/types/user'

export function getUserProfile(username: string) {
  return request.get<ApiResponse<UserProfile>>(`/users/${username}/profile`)
}

export function updateProfile(data: Partial<UserSettings>) {
  return request.put<ApiResponse<UserProfile>>('/users/me', data)
}

export function changePassword(oldPassword: string, newPassword: string) {
  return request.put<ApiResponse<null>>('/users/me/password', { oldPassword, newPassword })
}

export function followUser(userId: string) {
  return request.post<ApiResponse<null>>(`/users/${userId}/follow`)
}

export function unfollowUser(userId: string) {
  return request.delete<ApiResponse<null>>(`/users/${userId}/follow`)
}

export function getFollowers(username: string, page: number, pageSize: number) {
  return request.get<ApiResponse<PaginatedData<FollowUser>>>(`/users/${username}/followers`, { params: { page, pageSize } })
}

export function getFollowing(username: string, page: number, pageSize: number) {
  return request.get<ApiResponse<PaginatedData<FollowUser>>>(`/users/${username}/following`, { params: { page, pageSize } })
}

export function getFavorites(page: number, pageSize: number) {
  return request.get<ApiResponse<PaginatedData<FavoriteArticle>>>('/users/me/favorites', { params: { page, pageSize } })
}

export function removeFavorite(articleId: string) {
  return request.delete<ApiResponse<null>>(`/users/me/favorites/${articleId}`)
}

export function getHistory(page: number, pageSize: number) {
  return request.get<ApiResponse<PaginatedData<HistoryItem>>>('/users/me/history', { params: { page, pageSize } })
}

export function clearHistory() {
  return request.delete<ApiResponse<null>>('/users/me/history')
}

export function uploadAvatar(file: File) {
  const formData = new FormData()
  formData.append('avatar', file)
  return request.post<ApiResponse<{ url: string }>>('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
