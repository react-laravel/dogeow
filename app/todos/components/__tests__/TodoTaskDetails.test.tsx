import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { TodoTaskDetails } from '../TodoTaskDetails'
import { TodoScheduleMeta } from '../TodoScheduleMeta'
import type { TodoTask } from '../../types'

const task: TodoTask = {
  id: 1,
  todo_list_id: 1,
  title: '交房租',
  is_completed: false,
  due_date: '2026-12-05',
  priority: 2,
  position: 0,
  created_at: '',
  updated_at: '',
}

describe('TodoTaskDetails', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 4, 10))
  })
  afterEach(() => vi.useRealTimers())

  function open(props: Partial<React.ComponentProps<typeof TodoTaskDetails>> = {}) {
    const onChange = vi.fn()
    render(<TodoTaskDetails task={task} onChange={onChange} {...props} />)
    fireEvent.click(screen.getByRole('button', { name: '日期与优先级 交房租' }))
    return onChange
  }

  it('sets quick dates and shows the current one as pressed', () => {
    const onChange = open()
    expect(screen.getByRole('button', { name: '明天' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: '今天' }))
    expect(onChange).toHaveBeenCalledWith({ due_date: '2026-12-04' })
    fireEvent.click(screen.getByRole('button', { name: '下周一' }))
    expect(onChange).toHaveBeenCalledWith({ due_date: '2026-12-07' })
  })

  it('picks and clears a custom date', () => {
    const onChange = open()
    fireEvent.change(screen.getByLabelText('选择截止日期'), { target: { value: '2026-12-25' } })
    expect(onChange).toHaveBeenCalledWith({ due_date: '2026-12-25' })
    fireEvent.click(screen.getByRole('button', { name: '清除截止日期' }))
    expect(onChange).toHaveBeenCalledWith({ due_date: null })
  })

  it('changes priority', () => {
    const onChange = open()
    expect(screen.getByRole('button', { name: '优先级中' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: '优先级高' }))
    expect(onChange).toHaveBeenCalledWith({ priority: 3 })
  })

  it('offers delete inside the popover', () => {
    const onDelete = vi.fn()
    open({ onDelete })
    fireEvent.click(screen.getByRole('button', { name: '删除任务' }))
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})

describe('TodoScheduleMeta', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 4, 10))
  })
  afterEach(() => vi.useRealTimers())

  it('renders nothing without due date or priority', () => {
    const { container } = render(<TodoScheduleMeta dueDate={null} priority={0} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('marks overdue dates and shows priority', () => {
    render(<TodoScheduleMeta dueDate="2026-12-01" priority={3} />)
    expect(screen.getByText('已逾期 · 12月1日')).toBeInTheDocument()
    expect(screen.getByText('高优先级')).toBeInTheDocument()
  })

  it('does not stress overdue for completed tasks', () => {
    render(<TodoScheduleMeta dueDate="2026-12-01" priority={0} muted />)
    expect(screen.getByText('12月1日')).toBeInTheDocument()
  })
})
