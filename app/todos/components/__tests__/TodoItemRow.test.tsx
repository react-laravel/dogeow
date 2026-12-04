import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TodoItemRow } from '../TodoItemRow'
import type { TodoTask } from '../../types'

// Mock @dnd-kit/sortable
const mockSetNodeRef = vi.fn()
const mockUseSortable = vi.fn((..._args: unknown[]) => ({
  attributes: { role: 'button' },
  listeners: { onPointerDown: vi.fn() },
  setNodeRef: mockSetNodeRef,
  transform: null,
  transition: undefined,
  isDragging: false,
}))

vi.mock('@dnd-kit/sortable', () => ({
  useSortable: (...args: unknown[]) => mockUseSortable(...args),
}))

vi.mock('@dnd-kit/utilities', () => ({
  CSS: {
    Transform: {
      toString: (transform: unknown) => JSON.stringify(transform),
    },
  },
}))

const createTask = (overrides: Partial<TodoTask> = {}): TodoTask => ({
  id: 1,
  title: 'Test Todo',
  is_completed: false,
  due_date: null,
  priority: 0,
  todo_list_id: 1,
  position: 0,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  ...overrides,
})

describe('TodoItemRow', () => {
  const defaultProps = {
    task: createTask(),
    isCompleted: false,
    onToggle: vi.fn(),
    onTitleBlur: vi.fn(),
    isEditing: false,
    onStartEdit: vi.fn(),
    editTitle: '',
    onEditTitleChange: vi.fn(),
  }

  it('renders task title', () => {
    render(<TodoItemRow {...defaultProps} />)
    expect(screen.getByText('Test Todo')).toBeTruthy()
  })

  it('renders "未命名" when title is empty', () => {
    render(<TodoItemRow {...defaultProps} task={createTask({ title: '' })} />)
    expect(screen.getByText('未命名')).toBeTruthy()
  })

  it('calls onToggle when checkbox button is clicked', () => {
    const onToggle = vi.fn()
    render(<TodoItemRow {...defaultProps} onToggle={onToggle} />)

    const toggleBtn = screen.getByRole('button', { name: '标记完成：Test Todo' })
    fireEvent.click(toggleBtn)
    expect(onToggle).toHaveBeenCalledTimes(1)
  })

  it('shows completed state with Check icon and line-through', () => {
    render(<TodoItemRow {...defaultProps} isCompleted={true} />)

    expect(screen.getByRole('button', { name: '标记未完成：Test Todo' })).toBeTruthy()
    const titleBtn = screen.getByText('Test Todo')
    expect(titleBtn.className).toContain('line-through')
  })

  it('calls onStartEdit when clicking the title in view mode', () => {
    const onStartEdit = vi.fn()
    render(<TodoItemRow {...defaultProps} onStartEdit={onStartEdit} />)

    fireEvent.click(screen.getByText('Test Todo'))
    expect(onStartEdit).toHaveBeenCalledTimes(1)
  })

  it('renders input in edit mode', () => {
    render(<TodoItemRow {...defaultProps} isEditing={true} editTitle="Editing..." />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveValue('Editing...')
  })

  it('calls onEditTitleChange when typing in edit mode', () => {
    const onEditTitleChange = vi.fn()
    render(
      <TodoItemRow
        {...defaultProps}
        isEditing={true}
        editTitle=""
        onEditTitleChange={onEditTitleChange}
      />
    )

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'new title' } })
    expect(onEditTitleChange).toHaveBeenCalledWith('new title')
  })

  it('calls onTitleBlur when input loses focus', () => {
    const onTitleBlur = vi.fn()
    render(
      <TodoItemRow {...defaultProps} isEditing={true} editTitle="test" onTitleBlur={onTitleBlur} />
    )

    const input = screen.getByRole('textbox')
    fireEvent.blur(input)
    expect(onTitleBlur).toHaveBeenCalledTimes(1)
  })

  it('calls onTitleBlur when Enter is pressed in edit mode', () => {
    const onTitleBlur = vi.fn()
    render(
      <TodoItemRow {...defaultProps} isEditing={true} editTitle="test" onTitleBlur={onTitleBlur} />
    )

    const input = screen.getByRole('textbox')
    input.focus()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onTitleBlur).toHaveBeenCalledTimes(1)
  })

  it('cancels instead of committing when Escape is pressed', () => {
    const onTitleBlur = vi.fn()
    const onCancelEdit = vi.fn()
    render(
      <TodoItemRow
        {...defaultProps}
        isEditing={true}
        editTitle="test"
        onTitleBlur={onTitleBlur}
        onCancelEdit={onCancelEdit}
      />
    )

    const input = screen.getByRole('textbox')
    input.focus()
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(onCancelEdit).toHaveBeenCalledTimes(1)
    expect(onTitleBlur).not.toHaveBeenCalled()
  })

  it('hides the drag handle when not sortable', () => {
    render(<TodoItemRow {...defaultProps} sortable={false} />)
    expect(screen.queryByRole('button', { name: /拖动排序/ })).toBeNull()
    expect(mockUseSortable).toHaveBeenLastCalledWith({ id: 1, disabled: true })
  })

  it('disables actions for a pending (unsaved) task', () => {
    render(<TodoItemRow {...defaultProps} isPending onDelete={vi.fn()} />)
    expect(screen.getByRole('button', { name: '标记完成：Test Todo' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '删除任务 Test Todo' })).toBeDisabled()
  })

  it('shows due date and priority meta under the title', () => {
    render(
      <TodoItemRow {...defaultProps} task={createTask({ due_date: '2020-01-01', priority: 3 })} />
    )
    expect(screen.getByText(/2020年1月1日/)).toBeInTheDocument()
    expect(screen.getByText('高优先级')).toBeInTheDocument()
  })

  it('renders the details trigger only when onScheduleChange is given', () => {
    const { rerender } = render(<TodoItemRow {...defaultProps} />)
    expect(screen.queryByRole('button', { name: '日期与优先级 Test Todo' })).toBeNull()
    rerender(<TodoItemRow {...defaultProps} onScheduleChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: '日期与优先级 Test Todo' })).toBeInTheDocument()
  })

  it('renders drag handle button', () => {
    render(<TodoItemRow {...defaultProps} />)

    const dragBtn = screen.getByRole('button', { name: '拖动排序 Test Todo' })
    expect(dragBtn).toBeTruthy()
  })

  it('calls onDelete when delete button is clicked', () => {
    const onDelete = vi.fn()
    render(<TodoItemRow {...defaultProps} onDelete={onDelete} />)

    fireEvent.click(screen.getByRole('button', { name: '删除任务 Test Todo' }))
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('hides delete button when onDelete is omitted', () => {
    render(<TodoItemRow {...defaultProps} />)
    expect(screen.queryByRole('button', { name: /删除任务/ })).toBeNull()
  })

  it('applies dragging class when isDragging is true', () => {
    mockUseSortable.mockReturnValueOnce({
      attributes: { role: 'button' },
      listeners: { onPointerDown: vi.fn() },
      setNodeRef: mockSetNodeRef,
      transform: null,
      transition: undefined,
      isDragging: true,
    })

    const { container } = render(<TodoItemRow {...defaultProps} />)

    const row = container.querySelector('.opacity-80')
    expect(row).toBeTruthy()
  })
})
