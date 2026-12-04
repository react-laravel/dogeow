import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { TodoAddForm } from '../TodoAddForm'

describe('TodoAddForm', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 4, 10))
  })
  afterEach(() => vi.useRealTimers())

  it('submits the parsed title, due date and priority, then clears', () => {
    const onAdd = vi.fn()
    render(<TodoAddForm onAdd={onAdd} />)
    const input = screen.getByRole('textbox', { name: '新任务' })

    fireEvent.change(input, { target: { value: '交房租 明天 !高' } })
    expect(screen.getByText('将添加：')).toBeInTheDocument()
    expect(screen.getByText('明天')).toBeInTheDocument()
    expect(screen.getByText('高优先级')).toBeInTheDocument()

    fireEvent.submit(input.closest('form')!)
    expect(onAdd).toHaveBeenCalledWith({ title: '交房租', due_date: '2026-12-05', priority: 3 })
    expect(input).toHaveValue('')
  })

  it('ignores blank input and clears with Escape', () => {
    const onAdd = vi.fn()
    render(<TodoAddForm onAdd={onAdd} />)
    const input = screen.getByRole('textbox', { name: '新任务' })

    fireEvent.submit(input.closest('form')!)
    expect(onAdd).not.toHaveBeenCalled()

    fireEvent.change(input, { target: { value: 'abc' } })
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(input).toHaveValue('')
  })
})
