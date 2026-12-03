import type { ReactNode } from 'react'

/**
 * 转义正则特殊字符，避免搜索 "c++"、"(" 等输入时抛错
 */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 将文本中与关键词匹配的部分（不区分大小写）包裹为 <mark>
 */
export function highlightText(text: string, term?: string): ReactNode {
  const keyword = term?.trim()
  if (!keyword) return text

  const lower = keyword.toLowerCase()
  const parts = text.split(new RegExp(`(${escapeRegExp(keyword)})`, 'gi'))
  return parts.map((part, i) =>
    part.toLowerCase() === lower ? (
      <mark key={i} className="bg-primary/20 rounded-sm text-inherit">
        {part}
      </mark>
    ) : (
      part
    )
  )
}
