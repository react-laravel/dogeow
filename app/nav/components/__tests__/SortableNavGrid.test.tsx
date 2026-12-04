import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { NavItem } from '@/app/nav/types'
import { SortableNavGrid } from '../SortableNavGrid'

const makeItem = (overrides: Partial<NavItem> = {}): NavItem => ({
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

describe('SortableNavGrid', () => {
  it('renders draggable tiles instead of links so sorting never opens a site', () => {
    render(
      <SortableNavGrid
        items={[makeItem({ id: 1, name: 'GitHub' }), makeItem({ id: 2, name: 'MDN' })]}
        onReorder={vi.fn()}
      />
    )
    expect(screen.getByRole('list', { name: '拖动调整站点顺序' })).toBeInTheDocument()
    expect(screen.getByLabelText('拖动排序：GitHub')).toBeInTheDocument()
    expect(screen.getByLabelText('拖动排序：MDN')).toBeInTheDocument()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
