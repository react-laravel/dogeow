import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildFolderHref, parseFolderParam, useFolderUrlSync } from '../useFolderUrlSync'
import useFileStore from '../../store/useFileStore'

const nav = vi.hoisted(() => ({ search: '', push: vi.fn() }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: nav.push }),
  usePathname: () => '/file',
  useSearchParams: () => new URLSearchParams(nav.search),
}))

describe('parseFolderParam', () => {
  it('accepts positive integer ids only', () => {
    expect(parseFolderParam('12')).toBe(12)
    expect(parseFolderParam(null)).toBeNull()
    expect(parseFolderParam('0')).toBeNull()
    expect(parseFolderParam('abc')).toBeNull()
    expect(parseFolderParam('1.5')).toBeNull()
  })
})

describe('buildFolderHref', () => {
  it('keeps other params and adds or removes folder', () => {
    const params = new URLSearchParams('view=list')
    expect(buildFolderHref('/file', params, 7)).toBe('/file?view=list&folder=7')
    expect(buildFolderHref('/file', new URLSearchParams('view=list&folder=7'), null)).toBe(
      '/file?view=list'
    )
    expect(buildFolderHref('/file', new URLSearchParams(), null)).toBe('/file')
  })
})

describe('useFolderUrlSync', () => {
  beforeEach(() => {
    nav.push.mockClear()
    window.history.replaceState(null, '', '/file')
  })

  afterEach(() => {
    act(() => useFileStore.setState({ currentFolderId: null, selectedFiles: [] }))
  })

  it('opens the folder from the URL on load without pushing history', () => {
    nav.search = 'view=grid&folder=5'
    window.history.replaceState(null, '', '/file?view=grid&folder=5')
    renderHook(() => useFolderUrlSync())

    expect(useFileStore.getState().currentFolderId).toBe(5)
    expect(nav.push).not.toHaveBeenCalled()
  })

  it('pushes a history entry when navigating to another folder', () => {
    nav.search = 'view=list'
    window.history.replaceState(null, '', '/file?view=list')
    renderHook(() => useFolderUrlSync())

    act(() => useFileStore.getState().navigateToFolder(9))
    expect(nav.push).toHaveBeenCalledWith('/file?view=list&folder=9', { scroll: false })
  })

  it('follows the URL when going back', () => {
    nav.search = 'folder=9'
    window.history.replaceState(null, '', '/file?folder=9')
    const { rerender } = renderHook(() => useFolderUrlSync())
    expect(useFileStore.getState().currentFolderId).toBe(9)

    nav.search = ''
    window.history.replaceState(null, '', '/file')
    rerender()
    expect(useFileStore.getState().currentFolderId).toBeNull()
    expect(nav.push).not.toHaveBeenCalled()
  })
})
