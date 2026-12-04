import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Dashboard from '../page'
import useAuthStore from '@/stores/authStore'

const { mockReplace, searchParamsRef } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
  searchParamsRef: { current: new URLSearchParams() },
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: vi.fn() }),
  useSearchParams: () => searchParamsRef.current,
}))

vi.mock('@/components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="protected">{children}</div>
  ),
}))

vi.mock('../components', async () => {
  const actual = await vi.importActual<typeof import('../components')>('../components')
  return {
    ...actual,
    HomePanel: () => <div>home-panel</div>,
    LocationPanel: () => <div>location-panel</div>,
    LogPanel: () => <div>log-panel</div>,
    CachePanel: () => <div>cache-panel</div>,
    OllamaPanel: () => <div>ollama-panel</div>,
  }
})

const setUser = (isAdmin: boolean) => {
  act(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: { id: 1, name: 'Test', email: 't@example.com', is_admin: isAdmin } as never,
    })
  })
}

describe('Dashboard page', () => {
  beforeEach(() => {
    mockReplace.mockReset()
    searchParamsRef.current = new URLSearchParams()
    useAuthStore.setState({ isAuthenticated: false, user: null })
  })

  it('hands unauthenticated visitors to ProtectedRoute instead of a stuck loading text', () => {
    render(<Dashboard />)

    expect(screen.getByTestId('protected')).toBeInTheDocument()
    expect(screen.queryByText('正在加载用户信息...')).not.toBeInTheDocument()
  })

  it('shows only public sections to non-admin users, without needing to open a sheet', () => {
    setUser(false)
    render(<Dashboard />)

    const nav = screen.getByRole('navigation', { name: '仪表盘导航' })
    // 手机标签与桌面侧栏各渲染一份
    expect(within(nav).getAllByRole('button', { name: '首页' })).toHaveLength(2)
    expect(within(nav).getAllByRole('button', { name: '我的位置' })).toHaveLength(2)
    expect(within(nav).queryByRole('button', { name: 'Laravel 日志' })).not.toBeInTheDocument()
    expect(screen.getByText('home-panel')).toBeInTheDocument()
  })

  it('shows admin sections once user info arrives after first render', () => {
    setUser(false)
    render(<Dashboard />)
    expect(screen.queryByRole('button', { name: '缓存管理' })).not.toBeInTheDocument()

    setUser(true)

    expect(screen.getAllByRole('button', { name: '缓存管理' })).toHaveLength(2)
  })

  it('marks the active section and switches sections without stacking history', () => {
    setUser(true)
    searchParamsRef.current = new URLSearchParams('section=logs')
    render(<Dashboard />)

    expect(screen.getByRole('heading', { level: 1, name: 'Laravel 日志' })).toBeInTheDocument()
    expect(screen.getByText('log-panel')).toBeInTheDocument()
    screen
      .getAllByRole('button', { name: 'Laravel 日志' })
      .forEach(button => expect(button).toHaveAttribute('aria-current', 'page'))

    fireEvent.click(screen.getAllByRole('button', { name: 'Ollama' })[0])

    expect(mockReplace).toHaveBeenCalledWith('?section=ollama', { scroll: false })
  })

  it('falls back to home when a non-admin requests an admin section', () => {
    setUser(false)
    searchParamsRef.current = new URLSearchParams('section=cache')
    render(<Dashboard />)

    expect(screen.getByText('home-panel')).toBeInTheDocument()
    expect(screen.queryByText('cache-panel')).not.toBeInTheDocument()
  })
})
