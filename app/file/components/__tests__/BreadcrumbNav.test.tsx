import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BreadcrumbNav from '../BreadcrumbNav'
import useFileStore from '../../store/useFileStore'

const crumbs = vi.hoisted(() => ({ data: [] as { id: number; name: string }[] }))
vi.mock('../../hooks/useBreadcrumbs', () => ({
  useBreadcrumbs: () => ({ data: crumbs.data, isLoading: false, error: undefined }),
}))

afterEach(() => {
  act(() => useFileStore.setState({ currentFolderId: null }))
})

describe('BreadcrumbNav', () => {
  it('marks the root as the current location at the top level', () => {
    crumbs.data = []
    render(<BreadcrumbNav />)
    expect(screen.getByText('主目录').closest('[aria-current="page"]')).not.toBeNull()
  })

  it('makes ancestors clickable and the current folder static', () => {
    crumbs.data = [
      { id: 1, name: '照片' },
      { id: 2, name: '旅行' },
    ]
    useFileStore.setState({ currentFolderId: 2 })
    render(<BreadcrumbNav />)

    expect(screen.getByText('旅行')).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: '照片' }))
    expect(useFileStore.getState().currentFolderId).toBe(1)

    fireEvent.click(screen.getByRole('button', { name: '主目录' }))
    expect(useFileStore.getState().currentFolderId).toBeNull()
  })
})
