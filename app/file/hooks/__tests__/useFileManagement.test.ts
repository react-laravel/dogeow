import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import useSWR from 'swr'
import { useFileManagement } from '../useFileManagement'

vi.mock('swr', () => ({ default: vi.fn(() => ({ data: [], mutate: vi.fn(), isLoading: false })) }))
vi.mock('@/lib/api', () => ({ get: vi.fn() }))

describe('file list query', () => {
  it('keeps special characters in the search value instead of changing query parameters', () => {
    const query = 'a&parent_id=42 + #中文'
    renderHook(() =>
      useFileManagement({
        currentFolderId: 7,
        searchQuery: query,
        sortField: 'name',
        sortDirection: 'asc',
        currentView: 'grid',
      })
    )
    const key = vi.mocked(useSWR).mock.calls[0]?.[0]
    expect(typeof key).toBe('string')
    const url = new URL(String(key), 'https://example.com')
    expect(url.searchParams.get('parent_id')).toBe('7')
    expect(url.searchParams.getAll('parent_id')).toHaveLength(1)
    expect(url.searchParams.get('search')).toBe(query)
  })
})

describe('file list scope and type filter', () => {
  const lastKey = () => {
    const calls = vi.mocked(useSWR).mock.calls
    return new URL(String(calls[calls.length - 2]?.[0]), 'https://example.com')
  }

  it('searches all folders only when there is a query', () => {
    renderHook(() =>
      useFileManagement({
        currentFolderId: 3,
        searchQuery: 'cover',
        sortField: 'created_at',
        sortDirection: 'desc',
        currentView: 'grid',
        searchScope: 'all',
      })
    )
    expect(lastKey().searchParams.get('scope')).toBe('all')

    renderHook(() =>
      useFileManagement({
        currentFolderId: 3,
        searchQuery: '',
        sortField: 'created_at',
        sortDirection: 'desc',
        currentView: 'grid',
        searchScope: 'all',
      })
    )
    expect(lastKey().searchParams.has('scope')).toBe(false)
  })

  it('adds the type filter even at the root with default sorting', () => {
    renderHook(() =>
      useFileManagement({
        currentFolderId: null,
        searchQuery: '',
        sortField: 'created_at',
        sortDirection: 'desc',
        currentView: 'grid',
        typeFilter: 'image',
      })
    )
    expect(lastKey().searchParams.get('type')).toBe('image')
  })
})
