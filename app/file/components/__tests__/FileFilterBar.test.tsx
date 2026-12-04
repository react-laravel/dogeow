import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import FileFilterBar from '../FileFilterBar'
import useFileStore from '../../store/useFileStore'

afterEach(() => {
  act(() =>
    useFileStore.setState({
      searchQuery: '',
      searchScope: 'all',
      typeFilter: null,
      selectedFiles: [],
    })
  )
})

describe('FileFilterBar', () => {
  it('filters by type and clears the selection', () => {
    useFileStore.setState({ selectedFiles: [1] })
    render(<FileFilterBar />)

    expect(screen.getByRole('radio', { name: '全部' })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByRole('radio', { name: '图片' }))

    expect(useFileStore.getState().typeFilter).toBe('image')
    expect(useFileStore.getState().selectedFiles).toEqual([])
    expect(screen.getByRole('radio', { name: '图片' })).toHaveAttribute('aria-checked', 'true')
  })

  it('only shows the search scope while searching', () => {
    const { rerender } = render(<FileFilterBar />)
    expect(screen.queryByRole('radiogroup', { name: '搜索范围' })).not.toBeInTheDocument()

    act(() => useFileStore.setState({ searchQuery: 'cover' }))
    rerender(<FileFilterBar />)

    expect(screen.getByRole('radio', { name: '所有文件夹' })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    fireEvent.click(screen.getByRole('radio', { name: '当前文件夹' }))
    expect(useFileStore.getState().searchScope).toBe('current')
  })
})
