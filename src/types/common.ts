export type ThemeMode = 'light' | 'dark' | 'auto'
export type LocaleType = 'zh-CN' | 'en-US'

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}
