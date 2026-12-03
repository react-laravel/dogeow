import { createItemFixture } from '@/app/thing/__tests__/fixtures'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ItemCard from '../ItemCard'

const mockItem = createItemFixture({
  id: 1,
  name: 'Test Item',
  description: 'A test description',
  category: { id: 1, name: 'Electronics' },
  tags: [{ id: 1, name: 'tag1', color: '#ff0000' }],
  status: 'active',
  primary_image: undefined,
  images: [],
  spot: undefined,
})

describe('ItemCard', () => {
  it('renders item name', () => {
    render(<ItemCard item={mockItem} onEdit={vi.fn()} onView={vi.fn()} />)
    expect(screen.getByText('Test Item')).toBeDefined()
  })

  it('renders item description', () => {
    render(<ItemCard item={mockItem} onEdit={vi.fn()} onView={vi.fn()} />)
    expect(screen.getByText('A test description')).toBeDefined()
  })

  it('renders category badge', () => {
    render(<ItemCard item={mockItem} onEdit={vi.fn()} onView={vi.fn()} />)
    expect(screen.getByText('Electronics')).toBeDefined()
  })

  it('calls onView when clicked', () => {
    const onView = vi.fn()
    render(<ItemCard item={mockItem} onEdit={vi.fn()} onView={onView} />)
    fireEvent.click(screen.getByRole('button', { name: '查看物品 Test Item' }))
    expect(onView).toHaveBeenCalled()
  })

  it('calls onView when Enter is pressed', () => {
    const onView = vi.fn()
    render(<ItemCard item={mockItem} onEdit={vi.fn()} onView={onView} />)
    fireEvent.keyDown(screen.getByRole('button', { name: '查看物品 Test Item' }), {
      key: 'Enter',
    })
    expect(onView).toHaveBeenCalled()
  })

  it('renders loading skeleton when isLoading is true', () => {
    render(<ItemCard item={{} as any} onEdit={vi.fn()} onView={vi.fn()} isLoading />)
    expect(screen.queryByText('Test Item')).toBeNull()
  })

  it('shows Uncategorized when no category', () => {
    const itemNoCat = { ...mockItem, category: undefined }
    render(<ItemCard item={itemNoCat} onEdit={vi.fn()} onView={vi.fn()} />)
    expect(screen.getByText('未分类')).toBeDefined()
  })

  it('数量大于 1 时显示数量，名称不再被固定宽度截断', () => {
    render(<ItemCard item={{ ...mockItem, quantity: 3 }} onEdit={vi.fn()} onView={vi.fn()} />)
    expect(screen.getByText('×3')).toBeInTheDocument()
    const title = screen.getByRole('heading', { level: 3 })
    expect(title).toHaveClass('flex-1', 'min-w-0', 'truncate')
    expect(title.className).not.toContain('max-w-[120px]')
  })
})
