/** 单个文件最大 10MB，避免超大文件卡死页面 */
export const MAX_FILE_SIZE = 10 * 1024 * 1024

/** 根据 base64 开头的魔数推断图片 MIME 类型 */
export function detectImageMime(base64: string): string {
  if (base64.startsWith('iVBORw0KGgo')) return 'image/png'
  if (base64.startsWith('/9j/')) return 'image/jpeg'
  if (base64.startsWith('R0lGOD')) return 'image/gif'
  if (base64.startsWith('UklGR')) return 'image/webp'
  if (base64.startsWith('PHN2Zy') || base64.startsWith('PD94bW')) return 'image/svg+xml'
  if (base64.startsWith('Qk')) return 'image/bmp'
  if (base64.startsWith('AAABAA')) return 'image/x-icon'
  return 'image/png'
}

/** 从粘贴的字符串中提取纯 base64 或 data URL */
export function parseBase64Input(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const dataUrlMatch = trimmed.match(/^data:([^;,]+);base64,(.+)$/s)
  if (dataUrlMatch) {
    // 去掉换行等空白（从邮件 / 日志复制时常见）
    const body = dataUrlMatch[2].replace(/\s+/g, '')
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(body)) return null
    return `data:${dataUrlMatch[1]};base64,${body}`
  }
  const body = trimmed.replace(/\s+/g, '')
  if (/^[A-Za-z0-9+/]+={0,2}$/.test(body)) return `data:${detectImageMime(body)};base64,${body}`
  return null
}

/** 去掉 data URL 前缀，只保留纯 base64 */
export function stripDataUrlPrefix(dataUrl: string): string {
  const index = dataUrl.indexOf(';base64,')
  return index === -1 ? dataUrl : dataUrl.slice(index + ';base64,'.length)
}

/** data URL 对应的文件扩展名，用于下载 */
export function getExtensionFromDataUrl(dataUrl: string): string {
  const mime = dataUrl.match(/^data:([^;,]+)/)?.[1] ?? ''
  const sub = mime.split('/')[1] ?? 'png'
  if (sub === 'jpeg') return 'jpg'
  if (sub === 'svg+xml') return 'svg'
  if (sub === 'x-icon') return 'ico'
  return sub || 'png'
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
