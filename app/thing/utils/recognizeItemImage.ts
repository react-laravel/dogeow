import { authenticatedInternalFetch } from '@/lib/api/internal-auth'
import type { Category } from '../types'

interface ItemImageSuggestion {
  name: string | null
  description: string | null
  categoryId: number | null
}

async function createRecognitionThumbnail(file: File) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('无法生成识别缩略图')

    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.8, 0.65, 0.5]) {
      const thumbnail = canvas.toDataURL('image/jpeg', quality).split(',')[1]
      if (thumbnail && thumbnail.length <= 384 * 1024) return thumbnail
    }
    throw new Error('识别缩略图过大')
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function recognizeItemImage(
  file: File,
  categories: Category[],
  signal: AbortSignal
): Promise<ItemImageSuggestion> {
  const image = await createRecognitionThumbnail(file).catch(() => {
    throw new Error('无法生成识别缩略图，可尝试上传 JPG、PNG 或 WebP')
  })
  const namesById = new Map(categories.map(category => [category.id, category.name]))
  const choices = categories.slice(0, 250).map(category => {
    const parent = category.parent_id ? namesById.get(category.parent_id) : undefined
    return {
      id: category.id,
      name: (parent ? `${parent} / ${category.name}` : category.name).slice(0, 280),
    }
  })
  const response = await authenticatedInternalFetch('/api/thing/recognize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, categories: choices }),
    signal,
  })
  if (!response.ok) {
    const result = await response.json().catch(() => null)
    throw new Error(result?.message || '图片识别暂时失败，请重试')
  }
  return response.json()
}
