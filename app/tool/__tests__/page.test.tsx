import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useRouter, useSearchParams } from 'next/navigation'
import ToolPage from '../page'
import { LAST_TOOL_STORAGE_KEY, resolveInitialToolId, DEFAULT_TOOL_ID } from '../tools'

vi.mock('@/components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

// 用轻量占位替换真实工具，只测试页面的选择逻辑
vi.mock('../components/TimeConverter', () => ({ default: () => <div>time-converter-body</div> }))
vi.mock('../components/WorldClock', () => ({ default: () => <div>world-clock-body</div> }))
vi.mock('../components/TextDiff', () => ({ default: () => <div>text-diff-body</div> }))
vi.mock('../components/Base64Image', () => ({ default: () => <div>base64-body</div> }))

const push = vi.fn()

describe('ToolPage', () => {
  beforeEach(() => {
    localStorage.clear()
    push.mockClear()
    vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>)
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams() as unknown as ReturnType<typeof useSearchParams>
    )
  })

  it('always shows every tool in the switcher', () => {
    render(<ToolPage />)
    const nav = screen.getByRole('navigation', { name: '工具列表' })
    expect(nav.querySelectorAll('button')).toHaveLength(4)
    expect(screen.getByRole('button', { name: /世界时钟/ })).toBeInTheDocument()
  })

  it('defaults to the time converter', () => {
    render(<ToolPage />)
    expect(screen.getByText('time-converter-body')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /时间转换器/ })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  it('switches tool instantly, updates URL and remembers it', () => {
    render(<ToolPage />)
    fireEvent.click(screen.getByRole('button', { name: /文本对比/ }))
    expect(screen.getByText('text-diff-body')).toBeInTheDocument()
    expect(push).toHaveBeenCalledWith('/?tool=text-diff', { scroll: false })
    expect(localStorage.getItem(LAST_TOOL_STORAGE_KEY)).toBe('text-diff')
  })

  it('restores the last used tool when URL has none', () => {
    localStorage.setItem(LAST_TOOL_STORAGE_KEY, 'base64-image')
    render(<ToolPage />)
    expect(screen.getByText('base64-body')).toBeInTheDocument()
  })

  it('prefers ?tool= from the URL', () => {
    localStorage.setItem(LAST_TOOL_STORAGE_KEY, 'base64-image')
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams('tool=world-clock') as unknown as ReturnType<typeof useSearchParams>
    )
    render(<ToolPage />)
    expect(screen.getByText('world-clock-body')).toBeInTheDocument()
  })
})

describe('resolveInitialToolId', () => {
  beforeEach(() => localStorage.clear())

  it('ignores invalid URL and stored ids', () => {
    localStorage.setItem(LAST_TOOL_STORAGE_KEY, 'nope')
    expect(resolveInitialToolId('bogus')).toBe(DEFAULT_TOOL_ID)
  })
})
