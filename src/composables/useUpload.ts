import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/api/request'
import { SUPPORTED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/utils/constants'

export function useUpload() {
  const uploading = ref(false)
  const progress = ref(0)
  const previewUrl = ref('')

  async function upload(file: File): Promise<string> {
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      ElMessage.error('不支持的图片格式')
      throw new Error('Invalid file type')
    }
    if (file.size > MAX_IMAGE_SIZE) {
      ElMessage.error('图片大小不能超过 5MB')
      throw new Error('File too large')
    }

    uploading.value = true
    progress.value = 0
    previewUrl.value = URL.createObjectURL(file)

    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await request.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress(e) {
          if (e.total) progress.value = Math.round((e.loaded / e.total) * 100)
        },
      })
      return (res.data as { data: { url: string } }).data.url
    } finally {
      uploading.value = false
      progress.value = 0
      URL.revokeObjectURL(previewUrl.value)
    }
  }

  return { uploading, progress, previewUrl, upload }
}
