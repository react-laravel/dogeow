import type { NavCategory } from '@/app/nav/types'

/**
 * 更新分类列表中的分类
 */
export function updateCategoryInList(
  categories: NavCategory[],
  id: number,
  updatedCategory: NavCategory
): NavCategory[] {
  // 合并而非替换：更新接口不返回 items / items_count，避免丢失已加载的导航项
  return categories.map(c => (c.id === id ? { ...c, ...updatedCategory } : c))
}

/**
 * 从分类列表中删除分类
 */
export function removeCategoryFromList(categories: NavCategory[], id: number): NavCategory[] {
  return categories.filter(c => c.id !== id)
}

/**
 * 添加分类到列表
 */
export function addCategoryToList(
  categories: NavCategory[],
  newCategory: NavCategory
): NavCategory[] {
  return [...categories, newCategory]
}

/**
 * 按给定 ID 顺序重排分类，并将 sort_order 重写为连续序号；
 * 未出现在 orderedIds 中的分类保持在末尾
 */
export function applyCategoryOrder(categories: NavCategory[], orderedIds: number[]): NavCategory[] {
  const position = new Map(orderedIds.map((id, index) => [id, index]))
  return [...categories]
    .sort(
      (a, b) =>
        (position.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
          (position.get(b.id) ?? Number.MAX_SAFE_INTEGER) || a.sort_order - b.sort_order
    )
    .map((category, index) => ({ ...category, sort_order: index }))
}
