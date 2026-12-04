import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HomePanel } from '../HomePanel'
import type { DashboardHomeLink } from '../../homeLinks'

const dashboardHomeLinks: DashboardHomeLink[] = [
  {
    id: 'mind',
    label: '知识图谱',
    caption: 'mind.dogeow.com',
    href: 'https://mind.dogeow.com/',
    icon: 'network',
    gradientClassName: 'bg-gradient-to-br from-violet-500 via-fuchsia-500 to-indigo-600',
  },
]

const { swrState, mockMutate } = vi.hoisted(() => ({
  swrState: { current: {} as Record<string, unknown> },
  mockMutate: vi.fn(),
}))

vi.mock('swr', () => ({
  default: () => ({ mutate: mockMutate, ...swrState.current }),
}))

vi.mock('@/lib/api', () => ({
  apiRequest: vi.fn(),
}))

describe('HomePanel', () => {
  beforeEach(() => {
    mockMutate.mockReset()
    swrState.current = { data: dashboardHomeLinks, isLoading: false }
  })

  it('shows a skeleton while links load', () => {
    swrState.current = { data: undefined, isLoading: true }
    render(<HomePanel />)

    expect(screen.getByRole('status', { name: '正在加载仪表盘链接' })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows an error with a retry button when loading fails', () => {
    swrState.current = { data: undefined, isLoading: false, error: new Error('boom') }
    render(<HomePanel />)

    expect(screen.getByText('仪表盘链接加载失败，请稍后重试')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '重试' }))
    expect(mockMutate).toHaveBeenCalledTimes(1)
  })

  it('shows an empty state instead of a blank panel', () => {
    swrState.current = { data: [], isLoading: false }
    render(<HomePanel />)

    expect(screen.getByText('暂无快捷链接')).toBeInTheDocument()
  })

  it('renders external link cards loaded from the Laravel API', () => {
    render(<HomePanel />)

    dashboardHomeLinks.forEach(item => {
      expect(screen.getByText(item.caption)).toBeInTheDocument()
    })
  })

  it('each link has href, target, and aria-label', () => {
    render(<HomePanel />)
    const links = screen.getAllByRole('link')

    links.forEach(link => {
      expect(link.hasAttribute('href')).toBe(true)
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.hasAttribute('aria-label')).toBe(true)
    })
  })

  it('each link has an icon', () => {
    const { container } = render(<HomePanel />)
    const links = container.querySelectorAll('a')

    links.forEach(link => {
      expect(link.querySelector('svg')).toBeTruthy()
    })
  })

  it('uses a high-contrast icon plate so glyphs stay visible on light cards', () => {
    const { container } = render(<HomePanel />)
    const iconPlate = container.querySelector('.bg-slate-950')
    expect(iconPlate).toBeTruthy()
    expect(iconPlate?.querySelector('svg')).toBeTruthy()
  })

  it('truncates long domains on one line and keeps the full text as a tooltip', () => {
    render(<HomePanel />)
    const caption = screen.getByText('mind.dogeow.com')

    expect(caption).toHaveClass('truncate')
    expect(caption).toHaveAttribute('title', 'mind.dogeow.com')
  })
})
