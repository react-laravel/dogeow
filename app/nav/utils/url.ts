/** 后端 nav_items.icon 字段长度上限 */
export const NAV_ICON_MAX_LENGTH = 100
/** 后端 nav_items.name 字段长度上限 */
export const NAV_NAME_MAX_LENGTH = 50

/**
 * 规范化用户输入的网址：去除首尾空白，缺少协议时补全 https://
 */
export function normalizeUrl(input: string): string {
  const value = input.trim()
  if (!value) return ''
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(value)) return value
  if (value.startsWith('//')) return `https:${value}`
  return `https://${value}`
}

/**
 * 判断是否为可访问的 http(s) 网址
 */
export function isHttpUrl(value: string): boolean {
  try {
    const { protocol, hostname } = new URL(value)
    return (protocol === 'http:' || protocol === 'https:') && hostname.includes('.')
  } catch {
    return false
  }
}

/**
 * 清理自动获取的网页标题：压缩空白并截断到后端允许的长度
 */
export function cleanFetchedTitle(title: string): string {
  return title.replace(/\s+/g, ' ').trim().slice(0, NAV_NAME_MAX_LENGTH)
}
