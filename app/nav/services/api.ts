import { NavCategory, NavItem } from '@/app/nav/types'
import { apiRequest, get, post, put, del } from '@/lib/api'

// 获取所有导航分类（及其导航项）
export async function getCategories(filterName?: string) {
  let url = `/nav/categories`
  if (filterName) {
    url += `?filter[name]=${encodeURIComponent(filterName)}`
  }
  const result = await apiRequest<NavCategory[]>(url, 'GET', undefined, { handleError: false })
  return Array.isArray(result) ? result : []
}

// 获取所有导航项（showAll 仅管理员有效，包含隐藏项）
export async function getItems(categoryId?: number, showAll = false) {
  const params = new URLSearchParams()
  if (categoryId) params.set('category_id', String(categoryId))
  if (showAll) params.set('show_all', '1')
  const query = params.toString()
  return await apiRequest<NavItem[]>(query ? `/nav/items?${query}` : '/nav/items')
}

// 获取单个导航项（包含隐藏项，供编辑页使用）
export async function getItem(id: number) {
  return await get<NavItem>(`/nav/items/${id}`)
}

// 记录点击
export async function recordClick(itemId: number) {
  return await post<{ success: boolean }>(`/nav/items/${itemId}/click`, {})
}

// 管理员接口
export async function getAllCategories() {
  // 管理员专用路由（auth:sanctum + admin），包含隐藏分类与 items_count
  const result = await apiRequest<NavCategory[]>(`/nav/categories/all`, 'GET', undefined, {
    handleError: false,
  })
  return Array.isArray(result) ? result : []
}

export async function createCategory(category: Partial<NavCategory>) {
  const result = await post<{ message: string; category: NavCategory }>(`/nav/categories`, category)
  return result.category
}

export async function updateCategory(id: number, category: Partial<NavCategory>) {
  const result = await put<{ message: string; category: NavCategory }>(
    `/nav/categories/${id}`,
    category
  )
  return result.category
}

export async function deleteCategory(id: number) {
  return await del<{ success: boolean }>(`/nav/categories/${id}`)
}

// 后端返回 { message, item }，这里解包为导航项本身
export async function createItem(item: Partial<NavItem>) {
  const result = await post<{ message: string; item: NavItem }>(`/nav/items`, item)
  return result.item
}

export async function updateItem(id: number, item: Partial<NavItem>) {
  const result = await put<{ message: string; item: NavItem }>(`/nav/items/${id}`, item)
  return result.item
}

export async function deleteItem(id: number) {
  return await del<{ success: boolean }>(`/nav/items/${id}`)
}

// 按给定顺序重排同一分类下的导航项
export async function reorderItems(categoryId: number, itemIds: number[]) {
  return await post<{ message: string }>(`/nav/items/reorder`, {
    nav_category_id: categoryId,
    item_ids: itemIds,
  })
}
