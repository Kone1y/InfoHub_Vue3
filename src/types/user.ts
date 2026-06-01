import type { UserRole } from './auth'

export interface UserProfile {
  id: string
  username: string
  avatar: string
  bio: string
  roles: UserRole[]
  articleCount: number
  followerCount: number
  followingCount: number
  createdAt: string
}

export interface UserSettings {
  name: string
  bio: string
  avatar: string
  email: string
  oldPassword: string
  newPassword: string
  confirmPassword: string
  emailNotification: boolean
  weeklyDigest: boolean
}

export interface FollowUser {
  id: string
  username: string
  avatar: string
  bio: string
  isFollowing: boolean
}

export interface FavoriteArticle {
  id: string
  articleId: string
  title: string
  excerpt: string
  cover: string
  authorName: string
  createdAt: string
}

export interface HistoryItem {
  id: string
  articleId: string
  title: string
  excerpt: string
  cover: string
  readAt: string
}
