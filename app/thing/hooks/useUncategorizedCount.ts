import useSWR from 'swr'
import { apiRequest } from '@/lib/api'

interface UncategorizedResponse {
  data?: unknown[]
  // Laravel 原生分页器把 total 平铺在顶层；API Resource 风格放在 meta 里
  total?: number
  meta?: {
    total: number
  }
}

// 后端通过 spatie query builder 的 filter[...] 识别筛选条件，只需要总数所以每页取 1 条
export const UNCATEGORIZED_COUNT_URL =
  '/things/items?filter[category_id]=uncategorized&filter[own]=1&page[size]=1'

export const useUncategorizedCount = () => {
  const { data, error, mutate } = useSWR<UncategorizedResponse>(UNCATEGORIZED_COUNT_URL, apiRequest)

  return {
    count: Number(data?.meta?.total ?? data?.total ?? 0) || 0,
    loading: !error && !data,
    error,
    refresh: mutate,
  }
}
