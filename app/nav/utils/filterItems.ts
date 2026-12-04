import type { NavCategory, NavItem } from '@/app/nav/types'
import { searchItems } from '@/app/nav/stores/utils/searchUtils'

export type CategoryFilter = number | 'all'

/**
 * 筛选首页展示的导航项：
 * - 有搜索词时跨所有分类搜索（名称、描述、网址），方便快速打开
 * - 否则按当前分类筛选
 */
export function filterNavItems(
  items: NavItem[],
  category: CategoryFilter,
  term: string
): NavItem[] {
  if (term.trim()) {
    return searchItems(items, term.trim())
  }
  if (category === 'all') return items
  return items.filter(item => item.nav_category_id === category)
}

/**
 * 统计每个分类下的导航项数量
 */
export function countItemsByCategory(items: NavItem[]): Record<number, number> {
  return items.reduce<Record<number, number>>((acc, item) => {
    acc[item.nav_category_id] = (acc[item.nav_category_id] ?? 0) + 1
    return acc
  }, {})
}

/**
 * 解析 URL 中的分类参数
 */
export function parseCategoryParam(value: string | null): CategoryFilter {
  if (!value) return 'all'
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : 'all'
}

/**
 * 按分类顺序、再按分类内 sort_order 排序，保证“全部”视图与分类顺序一致
 */
export function sortItemsByCategory(items: NavItem[], categories: NavCategory[]): NavItem[] {
  const position = new Map(categories.map((category, index) => [category.id, index]))
  return [...items].sort(
    (a, b) =>
      (position.get(a.nav_category_id) ?? Number.MAX_SAFE_INTEGER) -
        (position.get(b.nav_category_id) ?? Number.MAX_SAFE_INTEGER) ||
      a.sort_order - b.sort_order ||
      a.id - b.id
  )
}

/**
 * 取点击次数最多的若干个导航项（点击数为 0 的不计入）
 */
export function getFrequentItems(items: NavItem[], limit = 6): NavItem[] {
  return items
    .filter(item => (item.clicks ?? 0) > 0)
    .sort((a, b) => b.clicks - a.clicks || a.sort_order - b.sort_order || a.id - b.id)
    .slice(0, limit)
}
