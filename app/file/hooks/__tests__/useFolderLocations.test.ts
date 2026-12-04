import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import useSWR from 'swr'
import { useFolderLocations } from '../useFolderLocations'
import useFileStore from '../../store/useFileStore'

vi.mock('swr', () => ({
  default: vi.fn(() => ({
    data: [{ id: 1, name: '照片', children: [{ id: 2, name: '旅行', children: [] }] }],
  })),
}))
vi.mock('@/lib/api', () => ({ get: vi.fn() }))

afterEach(() => {
  act(() => useFileStore.setState({ searchQuery: '', searchScope: 'all', currentFolderId: null }))
  vi.mocked(useSWR).mockClear()
})

describe('useFolderLocations', () => {
  it('does not load the tree or label results when not searching everywhere', () => {
    const { result } = renderHook(() => useFolderLocations())
    expect(vi.mocked(useSWR).mock.calls[0]?.[0]).toBeNull()
    expect(result.current(2)).toBeNull()
  })

  it('names the containing folder for results outside the current folder', () => {
    useFileStore.setState({ searchQuery: 'cover', searchScope: 'all', currentFolderId: 1 })
    const { result } = renderHook(() => useFolderLocations())

    expect(vi.mocked(useSWR).mock.calls[0]?.[0]).toBe('/cloud/tree')
    expect(result.current(2)).toBe('旅行')
    expect(result.current(null)).toBe('主目录')
    // 就在当前目录中的结果不需要额外标注
    expect(result.current(1)).toBeNull()
  })
})
