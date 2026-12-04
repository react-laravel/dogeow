import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSearchParams } from 'next/navigation'
import type { NavCategory, NavItem } from '@/app/nav/types'
import { useNavStore } from '@/app/nav/stores/navStore'
import useAuthStore from '@/stores/authStore'
import NavPage from '../page'

const mockGetCategories = vi.fn()
const mockGetItems = vi.fn()

vi.mock('@/app/nav/services/api', () => ({
  getCategories: (...args: unknown[]) => mockGetCategories(...args),
  getItems: (...args: unknown[]) => mockGetItems(...args),
  recordClick: vi.fn().mockResolvedValue({ success: true }),
  reorderItems: vi.fn().mockResolvedValue({ message: 'ok' }),
}))

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (_key: string, fallback?: string) => fallback ?? _key }),
}))

const makeCategory = (overrides: Partial<NavCategory>): NavCategory => ({
  id: 1,
  name: '开发',
  icon: null,
  description: null,
  sort_order: 0,
  is_visible: true,
  created_at: '',
  updated_at: '',
  deleted_at: null,
  ...overrides,
})

const makeItem = (overrides: Partial<NavItem>): NavItem => ({
  id: 1,
  nav_category_id: 1,
  name: 'Item',
  url: 'https://example.com',
  icon: null,
  description: null,
  sort_order: 0,
  is_visible: true,
  is_new_window: true,
  clicks: 0,
  created_at: '',
  updated_at: '',
  deleted_at: null,
  ...overrides,
})

const items = [
  makeItem({ id: 1, nav_category_id: 1, name: 'GitHub', clicks: 9 }),
  makeItem({ id: 2, nav_category_id: 1, name: 'MDN', sort_order: 1, clicks: 4 }),
  makeItem({ id: 3, nav_category_id: 2, name: 'Figma' }),
  makeItem({ id: 4, nav_category_id: 2, name: 'Dribbble', sort_order: 1 }),
  makeItem({ id: 5, nav_category_id: 2, name: 'Behance', sort_order: 2 }),
  makeItem({ id: 6, nav_category_id: 2, name: 'Coolors', sort_order: 3 }),
]

function setAdmin(isAdmin: boolean) {
  useAuthStore.setState({
    isAuthenticated: true,
    user: { id: 1, name: 'Test', email: 't@example.com', is_admin: isAdmin } as never,
  })
}

describe('NavPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useNavStore.setState({
      categories: [],
      allCategories: [],
      items: [],
      isSampleData: false,
      loading: false,
      error: null,
      searchTerm: '',
    })
    mockGetCategories.mockResolvedValue([
      makeCategory({ id: 1, name: '开发' }),
      makeCategory({ id: 2, name: '设计', sort_order: 1 }),
    ])
    mockGetItems.mockResolvedValue(items)
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams() as unknown as ReturnType<typeof useSearchParams>
    )
  })

  it('shows the most visited sites in the "all" view', async () => {
    setAdmin(false)
    render(<NavPage />)

    const heading = await screen.findByRole('heading', { name: '最常访问' })
    const section = heading.closest('section')!
    const links = section.querySelectorAll('a')
    expect([...links].map(a => a.textContent)).toEqual(['GitHub', 'MDN'])
  })

  it('lets admins toggle sort mode inside a category', async () => {
    setAdmin(true)
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams('category=2') as unknown as ReturnType<typeof useSearchParams>
    )
    const user = userEvent.setup()
    render(<NavPage />)

    const sortButton = await screen.findByRole('button', { name: '排序' })
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0)

    await user.click(sortButton)
    expect(screen.getByRole('list', { name: '拖动调整站点顺序' })).toBeInTheDocument()
    expect(screen.getByLabelText('拖动排序：Figma')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '完成' }))
    await waitFor(() => expect(screen.queryByRole('list', { name: '拖动调整站点顺序' })).toBeNull())
  })

  it('hides sorting for non-admins and in the "all" view', async () => {
    setAdmin(false)
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams('category=2') as unknown as ReturnType<typeof useSearchParams>
    )
    render(<NavPage />)
    await screen.findByText('Figma')
    expect(screen.queryByRole('button', { name: '排序' })).toBeNull()
  })

  it('shows an error with retry instead of an empty state when loading fails', async () => {
    setAdmin(true)
    mockGetCategories.mockRejectedValueOnce(new Error('network'))
    mockGetItems.mockRejectedValueOnce(new Error('network'))
    const user = userEvent.setup()
    render(<NavPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('导航加载失败')
    expect(screen.queryByText('暂无导航站点')).toBeNull()

    await user.click(screen.getByRole('button', { name: '重试' }))
    expect((await screen.findAllByText('GitHub')).length).toBeGreaterThan(0)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
