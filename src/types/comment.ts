export interface Comment {
  id: string
  articleId: string
  parentId: string | null
  authorId: string
  authorName: string
  authorAvatar: string
  content: string
  likeCount: number
  isLiked: boolean
  replies: Comment[]
  createdAt: string
}

export interface CommentCreatePayload {
  articleId: string
  parentId?: string
  content: string
}

export interface SearchResult {
  id: string
  title: string
  excerpt: string
  cover: string
  authorName: string
  category: string
  createdAt: string
  highlight?: string
}
