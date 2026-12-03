import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DndContext } from '@dnd-kit/core'
import { SortableContext } from '@dnd-kit/sortable'
import type { NavCategory } from '@/app/nav/types'
import { SortableCategoryRow } from '../SortableCategoryRow'

const makeCategory = (overrides: Partial<NavCategory> = {}): NavCategory => ({
  id: 1,
  name: '开发',
  icon: null,
  description: null,
  sort_order: 0,
  is_visible: true,
  created_at: '',
  updated_at: '',
  deleted_at: null,
  items_count: 0,
  ...overrides,
})

function renderRow(
  category: NavCategory,
  handlers: Partial<Parameters<typeof SortableCategoryRow>[0]> = {}
) {
  const props = {
    category,
    busy: false,
    onRename: vi.fn().mockResolvedValue(true),
    onToggleVisible: vi.fn(),
    onDelete: vi.fn(),
    ...handlers,
  }
  render(
    <DndContext>
      <SortableContext items={[category.id]}>
        <ul>
          <SortableCategoryRow {...props} />
        </ul>
      </SortableContext>
    </DndContext>
  )
  return props
}

describe('SortableCategoryRow', () => {
  it('shows the item count and a drag handle', () => {
    renderRow(makeCategory({ items_count: 3 }))
    expect(screen.getByText('3 个站点')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '拖动排序：开发' })).toBeInTheDocument()
  })

  it('disables delete while the category still has items', () => {
    renderRow(makeCategory({ items_count: 2 }))
    const del = screen.getByRole('button', { name: '删除 开发' })
    expect(del).toBeDisabled()
    expect(del).toHaveAttribute('title', '请先移动或删除该分类下的站点')
  })

  it('calls onDelete for an empty category', async () => {
    const user = userEvent.setup()
    const props = renderRow(makeCategory())
    await user.click(screen.getByRole('button', { name: '删除 开发' }))
    expect(props.onDelete).toHaveBeenCalledWith(props.category)
  })

  it('renames inline and saves with Enter', async () => {
    const user = userEvent.setup()
    const props = renderRow(makeCategory())
    await user.click(screen.getByRole('button', { name: '重命名 开发' }))
    const input = screen.getByRole('textbox', { name: '分类名称' })
    await user.clear(input)
    await user.type(input, '前端{Enter}')
    expect(props.onRename).toHaveBeenCalledWith(props.category, '前端')
  })

  it('does not save an unchanged name', async () => {
    const user = userEvent.setup()
    const props = renderRow(makeCategory())
    await user.click(screen.getByRole('button', { name: '重命名 开发' }))
    await user.type(screen.getByRole('textbox', { name: '分类名称' }), '{Enter}')
    expect(props.onRename).not.toHaveBeenCalled()
    expect(screen.queryByRole('textbox', { name: '分类名称' })).toBeNull()
  })

  it('marks hidden categories', () => {
    renderRow(makeCategory({ is_visible: false, items_count: 1 }))
    expect(screen.getByText('1 个站点 · 已隐藏')).toBeInTheDocument()
  })
})
