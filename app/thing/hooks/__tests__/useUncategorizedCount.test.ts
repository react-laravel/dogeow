import { describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'
import { SWRConfig } from 'swr'
import { apiRequest } from '@/lib/api'
import { UNCATEGORIZED_COUNT_URL, useUncategorizedCount } from '../useUncategorizedCount'

vi.mock('@/lib/api', () => ({
  apiRequest: vi.fn().mockResolvedValue({
    data: [],
    meta: { total: 5 },
  }),
}))

describe('useUncategorizedCount', () => {
  it('initializes with loading state', () => {
    const { result } = renderHook(() => useUncategorizedCount())
    expect(result.current.loading).toBe(true)
    expect(result.current.count).toBe(0)
  })

  it('returns count from meta after loading', async () => {
    const { result } = renderHook(() => useUncategorizedCount())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.count).toBe(5)
  })

  it('has refresh method', () => {
    const { result } = renderHook(() => useUncategorizedCount())
    expect(typeof result.current.refresh).toBe('function')
  })

  it('使用后端识别的 filter 参数，并兼容平铺的 Laravel 分页器', async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({ data: [{}], total: 3, current_page: 1 })
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(SWRConfig, { value: { provider: () => new Map() } }, children)

    const { result } = renderHook(() => useUncategorizedCount(), { wrapper })
    await waitFor(() => expect(result.current.count).toBe(3))
    expect(UNCATEGORIZED_COUNT_URL).toContain('filter[category_id]=uncategorized')
    expect(UNCATEGORIZED_COUNT_URL).toContain('filter[own]=1')
    expect(apiRequest).toHaveBeenCalledWith(UNCATEGORIZED_COUNT_URL)
  })
})
