export interface Article {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string
  cover: string
  categoryId: string
  tags: Tag[]
  authorId: string
  authorName: string
  authorAvatar: string
  status: ArticleStatus
  viewCount: number
  likeCount: number
  commentCount: number
  createdAt: string
  updatedAt: string
}

export type ArticleStatus = 'published' | 'draft' | 'pending'

export interface ArticleCreatePayload {
  title: string
  content: string
  excerpt: string
  cover: string
  categoryId: string
  tags: string[]
  status: ArticleStatus
}

export interface ArticleUpdatePayload extends Partial<ArticleCreatePayload> {}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  parentId: string | null
  articleCount: number
  children?: Category[]
}

export interface Tag {
  id: string
  name: string
  slug: string
  articleCount: number
}
