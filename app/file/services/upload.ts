import { API_URL } from '@/lib/api/url'
import {
  createBrowserRequestHeaders,
  ensureCsrfCookie,
  getXsrfTokenFromCookie,
} from '@/lib/api/browser-request'
import useAuthStore from '@/stores/authStore'
import { UPLOAD_CONFIG, formatFileSize } from '../constants'

/** 上传失败，带 HTTP 状态码（网络错误时为 0）。 */
export class UploadError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message)
    this.name = 'UploadError'
  }
}

/** 本地校验：返回失败原因，通过时返回 null。 */
export function getUploadValidationError(file: File): string | null {
  const { maxFileSize, allowedTypes } = UPLOAD_CONFIG
  if (file.size > maxFileSize) {
    return `文件超过 ${formatFileSize(maxFileSize)} 限制`
  }
  if (!allowedTypes.some(type => file.type.startsWith(type))) {
    return '不支持的文件类型'
  }
  return null
}

function parseServerMessage(responseText: string): string | null {
  try {
    const body = JSON.parse(responseText) as { message?: unknown; error?: unknown }
    if (typeof body.message === 'string' && body.message) return body.message
    if (typeof body.error === 'string' && body.error) return body.error
  } catch {
    // 非 JSON 响应（如 413 的 HTML 页面）走状态码兜底文案
  }
  return null
}

/** 把 HTTP 状态码转换成用户能看懂的失败原因。 */
export function describeUploadError(status: number, responseText = ''): string {
  switch (status) {
    case 0:
      return '网络连接失败'
    case 401:
      return '登录已过期，请重新登录'
    case 413:
      return '文件超过服务器允许的大小'
    case 429:
      return '上传太频繁，请稍后重试'
    default:
      if (status >= 500) return '服务器出错，请稍后重试'
      return parseServerMessage(responseText) ?? `上传失败（${status}）`
  }
}

interface UploadWithProgressOptions {
  file: File
  parentId: number | null
  onProgress?: (percent: number) => void
  signal?: AbortSignal
}

/**
 * 使用 XHR 上传单个文件（fetch 无法报告上传进度）。
 * 与 lib/api 保持相同的鉴权与 CSRF 头。
 */
export async function uploadWithProgress({
  file,
  parentId,
  onProgress,
  signal,
}: UploadWithProgressOptions): Promise<unknown> {
  await ensureCsrfCookie()

  const formData = new FormData()
  formData.append('file', file)
  formData.append('parent_id', parentId ? parentId.toString() : '')

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_URL}/api/cloud/files`)
    xhr.withCredentials = true

    createBrowserRequestHeaders({
      method: 'POST',
      token: useAuthStore.getState().token,
      isFormData: true,
      xsrfToken: getXsrfTokenFromCookie(),
    }).forEach((value, key) => xhr.setRequestHeader(key, value))

    xhr.upload.onprogress = event => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100)
        try {
          resolve(xhr.responseText ? JSON.parse(xhr.responseText) : null)
        } catch {
          resolve(null)
        }
        return
      }
      reject(new UploadError(describeUploadError(xhr.status, xhr.responseText), xhr.status))
    }
    xhr.onerror = () => reject(new UploadError(describeUploadError(0), 0))
    xhr.onabort = () => reject(new UploadError('已取消', -1))

    signal?.addEventListener('abort', () => xhr.abort(), { once: true })
    xhr.send(formData)
  })
}
