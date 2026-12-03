export type PageToken = number | 'ellipsis-start' | 'ellipsis-end'

/**
 * 生成分页按钮序列：始终包含首页、尾页和当前页附近的页码，其余折叠为省略号。
 * 避免页数很多时在手机上横向溢出。
 */
export function getPageWindow(current: number, total: number, siblings = 1): PageToken[] {
  if (total <= 0) return []

  const safeCurrent = Math.min(Math.max(current, 1), total)
  // 首尾 + 当前页两侧 + 两个省略号位置
  const maxVisible = siblings * 2 + 5

  if (total <= maxVisible) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const start = Math.max(2, safeCurrent - siblings)
  const end = Math.min(total - 1, safeCurrent + siblings)
  const tokens: PageToken[] = [1]

  if (start > 2) tokens.push('ellipsis-start')
  for (let page = start; page <= end; page++) tokens.push(page)
  if (end < total - 1) tokens.push('ellipsis-end')

  tokens.push(total)
  return tokens
}
