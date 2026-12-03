import { createItemFixture } from '@/app/thing/__tests__/fixtures'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ThingContent from '../ThingContent'

vi.mock('@/components/ui/pagination', () => ({
  Pagination: ({ children }: any) => <div data-testid="pagination">{children}</div>,
  PaginationContent: ({ children }: any) => <div>{children}</div>,
  PaginationItem: ({ children }: any) => <div>{children}</div>,
  PaginationLink: ({ children, isActive, onClick }: any) => (
    <button data-active={String(isActive)} onClick={onClick}>
      {children}
    </button>
  ),
  PaginationEllipsis: () => <span>…</span>,
  PaginationNext: ({ onClick, className }: any) => (
    <button onClick={onClick} className={className}>
      Next
    </button>
  ),
  PaginationPrevious: ({ onClick, className }: any) => (
    <button onClick={onClick} className={className}>
      Previous
    </button>
  ),
}))

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, asChild, ...props }: any) =>
    asChild ? (
      children
    ) : (
      <button onClick={onClick} {...props}>
        {children}
      </button>
    ),
}))

const mockItems = [
  createItemFixture({
    id: 1,
    name: 'Item 1',
    status: 'active',
    images: [],
    primary_image: undefined,
    category: { id: 1, name: 'Cat1' },
    tags: [],
    spot: undefined,
  }),
]

describe('ThingContent', () => {
  const defaultProps = {
    items: mockItems,
    loading: false,
    error: null,
    meta: { current_page: 1, last_page: 1, per_page: 10, total: 1 },
    currentPage: 1,
    searchTerm: '',
    hasActiveFilters: false,
    viewMode: 'list' as 'list' | 'gallery',
    onPageChange: vi.fn(),
    onItemEdit: vi.fn(),
    onItemView: vi.fn(),
    onReload: vi.fn(),
    onClearFilters: vi.fn(),
  }

  it('renders loading skeletons when loading', () => {
    const { container } = render(<ThingContent {...defaultProps} loading items={[]} meta={null} />)
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0)
  })

  it('renders error state', () => {
    render(<ThingContent {...defaultProps} error="Failed to load" items={[]} meta={null} />)
    expect(screen.getByText('加载失败')).toBeDefined()
  })

  it('renders empty state when no items', () => {
    render(
      <ThingContent
        {...defaultProps}
        items={[]}
        meta={{ current_page: 1, last_page: 1, per_page: 10, total: 0 }}
      />
    )
    expect(screen.getByText('暂无物品')).toBeDefined()
  })

  it('renders items in list view', () => {
    render(<ThingContent {...defaultProps} items={mockItems} />)
    expect(screen.getByText('Item 1')).toBeDefined()
  })

  it('calls onItemView when item clicked', () => {
    const onItemView = vi.fn()
    render(<ThingContent {...defaultProps} items={mockItems} onItemView={onItemView} />)
    fireEvent.click(screen.getByText('Item 1'))
    expect(onItemView).toHaveBeenCalledWith(1)
  })

  it('无物品且无筛选时提供添加第一个物品入口', () => {
    render(
      <ThingContent
        {...defaultProps}
        items={[]}
        meta={{ current_page: 1, last_page: 1, per_page: 10, total: 0 }}
      />
    )
    expect(screen.getByRole('link', { name: /添加第一个物品/ })).toHaveAttribute(
      'href',
      '/thing/add'
    )
  })

  it('搜索无结果时提供清除入口', () => {
    const onClearFilters = vi.fn()
    render(
      <ThingContent
        {...defaultProps}
        items={[]}
        searchTerm="牙刷"
        onClearFilters={onClearFilters}
        meta={{ current_page: 1, last_page: 1, per_page: 10, total: 0 }}
      />
    )
    expect(screen.getByText('没有找到物品')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '清除搜索和筛选' }))
    expect(onClearFilters).toHaveBeenCalled()
  })

  it('显示物品总数', () => {
    render(
      <ThingContent
        {...defaultProps}
        meta={{ current_page: 1, last_page: 1, per_page: 10, total: 12 }}
      />
    )
    expect(screen.getByText('共 12 件物品')).toBeInTheDocument()
  })

  it('页数很多时折叠页码', () => {
    render(
      <ThingContent
        {...defaultProps}
        currentPage={10}
        meta={{ current_page: 10, last_page: 20, per_page: 10, total: 200 }}
      />
    )
    expect(screen.getByRole('button', { name: '20' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '5' })).not.toBeInTheDocument()
    expect(screen.getAllByText('…')).toHaveLength(2)
  })
})
