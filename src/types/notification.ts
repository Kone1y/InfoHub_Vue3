export interface Notification {
  id: string
  type: 'comment' | 'follow' | 'like' | 'system' | 'approved'
  title: string
  content: string
  isRead: boolean
  actorId: string
  actorName: string
  actorAvatar: string
  targetId: string
  targetType: string
  createdAt: string
}
