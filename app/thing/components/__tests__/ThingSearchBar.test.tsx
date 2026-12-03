import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import ThingSearchBar from '../ThingSearchBar'

describe('ThingSearchBar', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('输入后防抖自动搜索', () => {
    const onSearch = vi.fn()
    render(<ThingSearchBar value="" onSearch={onSearch} debounceMs={300} />)

    fireEvent.change(screen.getByRole('searchbox', { name: '搜索物品' }), {
      target: { value: ' 牙刷 ' },
    })
    expect(onSearch).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(onSearch).toHaveBeenCalledWith('牙刷')
  })

  it('回车立即搜索，清除按钮复位', () => {
    const onSearch = vi.fn()
    render(<ThingSearchBar value="" onSearch={onSearch} />)
    const input = screen.getByRole('searchbox', { name: '搜索物品' })

    fireEvent.change(input, { target: { value: '充电器' } })
    fireEvent.submit(input.closest('form')!)
    expect(onSearch).toHaveBeenLastCalledWith('充电器')

    fireEvent.click(screen.getByRole('button', { name: '清除搜索' }))
    expect(onSearch).toHaveBeenLastCalledWith('')
    expect(input).toHaveValue('')
  })

  it('外部搜索词变化时同步输入框且不重复触发', () => {
    const onSearch = vi.fn()
    const { rerender } = render(<ThingSearchBar value="" onSearch={onSearch} />)
    rerender(<ThingSearchBar value="雨伞" onSearch={onSearch} />)

    expect(screen.getByRole('searchbox', { name: '搜索物品' })).toHaveValue('雨伞')
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onSearch).not.toHaveBeenCalled()
  })

  it('提供添加物品入口', () => {
    render(<ThingSearchBar value="" onSearch={vi.fn()} />)
    expect(screen.getByRole('link', { name: '添加物品' })).toHaveAttribute('href', '/thing/add')
  })
})
