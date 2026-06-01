export type MediaFileType = 'image' | 'document' | 'other'

export interface MediaFile {
  id: string
  name: string
  url: string
  thumbnailUrl: string
  type: MediaFileType
  mimeType: string
  size: number
  width?: number
  height?: number
  createdAt: string
}

export interface UploadProgress {
  file: File
  progress: number
  status: 'uploading' | 'success' | 'error'
  url?: string
}
