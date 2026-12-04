import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { SWRConfig } from 'swr'
import TodosPage from '../page'
import type { TodoList, TodoTask } from '../types'

const api = vi.hoisted(() => ({
  fetchTodoLists: vi.fn(),
  fetchTodoList: vi.fn(),
  createTodoList: vi.fn(),
  updateTodoList: vi.fn(),
  deleteTodoList: vi.fn(),
  createTodoTask: vi.fn(),
  updateTodoTask: vi.fn(),
  deleteTodoTask: vi.fn(),
  reorderTodoTasks: vi.fn(),
}))
const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }))

vi.mock('../api', () => api)
vi.mock('sonner', () => ({ toast: toastMock }))
vi.mock('@/stores/authStore', () => ({
  default: () => ({ isAuthenticated: true, loading: false }),
}))
vi.mock('@/components/layout', () => ({
  PageContainer: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
  PageHeader: ({ title, actions }: { title: React.ReactNode; actions?: React.ReactNode }) => (
    <header>
      <h1>{title}</h1>
      {actions}
    </header>
  ),
}))

const task = (overrides: Partial<TodoTask>): TodoTask => ({
  id: 1,
  todo_list_id: 1,
  title: 'Task',
  is_completed: false,
  due_date: null,
  priority: 0,
  position: 0,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  ...overrides,
})

const makeList = (overrides: Partial<TodoList>): TodoList => ({
  id: 1,
  user_id: 1,
  name: '工作',
  description: null,
  position: 0,
  created_at: '',
  updated_at: '',
  tasks: [],
  ...overrides,
})

function renderPage() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <TodosPage />
    </SWRConfig>
  )
}

describe('TodosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
    api.fetchTodoLists.mockResolvedValue([
      makeList({
        id: 1,
        name: '工作',
        tasks: [
          task({ id: 1, title: '写周报', position: 0 }),
          task({ id: 2, title: '已交付', position: 1, is_completed: true }),
        ],
      }),
      makeList({ id: 2, name: '生活', tasks: [task({ id: 3, title: '买牛奶', todo_list_id: 2 })] }),
    ])
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows open tasks and keeps completed ones in a collapsed section', async () => {
    renderPage()
    expect(await screen.findByText('写周报')).toBeInTheDocument()
    expect(screen.queryByText('已交付')).toBeNull()

    const toggle = screen.getByRole('button', { name: /已完成 1/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    expect(screen.getByText('已交付')).toBeInTheDocument()
    expect(window.localStorage.getItem('todos:show-completed')).toBe('true')
  })

  it('adds tasks optimistically and keeps the input usable for rapid entry', async () => {
    let resolveFirst: (value: TodoTask) => void = () => undefined
    api.createTodoTask
      .mockImplementationOnce(() => new Promise(resolve => (resolveFirst = resolve)))
      .mockResolvedValueOnce(task({ id: 11, title: '第二条', position: 3 }))
    renderPage()
    const input = await screen.findByRole('textbox', { name: '新任务' })

    fireEvent.change(input, { target: { value: '第一条' } })
    fireEvent.submit(input.closest('form')!)
    expect(screen.getByText('第一条')).toBeInTheDocument()
    expect(input).toHaveValue('')
    expect(input).not.toBeDisabled()

    fireEvent.change(input, { target: { value: '第二条' } })
    fireEvent.submit(input.closest('form')!)
    expect(screen.getByText('第二条')).toBeInTheDocument()
    // 请求串行：第一条返回前不会发出第二条
    await act(async () => undefined)
    expect(api.createTodoTask).toHaveBeenCalledTimes(1)

    await act(async () => resolveFirst(task({ id: 10, title: '第一条', position: 2 })))
    await waitFor(() => expect(api.createTodoTask).toHaveBeenCalledTimes(2))
    expect(api.createTodoTask).toHaveBeenLastCalledWith('1', {
      title: '第二条',
      due_date: null,
      priority: 0,
    })
    expect(screen.getByText('第一条')).toBeInTheDocument()
  })

  it('completes a task optimistically and offers undo', async () => {
    api.updateTodoTask.mockImplementation((_l: string, id: number, payload: Partial<TodoTask>) =>
      Promise.resolve(task({ id, title: '写周报', ...payload }))
    )
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: '标记完成：写周报' }))

    expect(screen.getByRole('button', { name: '标记未完成：写周报' })).toBeInTheDocument()
    await waitFor(() => expect(toastMock.success).toHaveBeenCalled())
    expect(api.updateTodoTask).toHaveBeenCalledWith('1', 1, { is_completed: true })

    const options = toastMock.success.mock.calls[0][1] as { action: { onClick: () => void } }
    await act(async () => options.action.onClick())
    expect(api.updateTodoTask).toHaveBeenLastCalledWith('1', 1, { is_completed: false })
  })

  it('rolls back completion when the request fails', async () => {
    api.updateTodoTask.mockRejectedValue(new Error('fail'))
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: '标记完成：写周报' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '标记完成：写周报' })).toBeInTheDocument()
    )
    expect(toastMock.success).not.toHaveBeenCalled()
  })

  it('defers deletion so it can be undone', async () => {
    renderPage()
    await screen.findByText('写周报')
    vi.useFakeTimers()

    fireEvent.click(screen.getByRole('button', { name: '删除任务 写周报' }))
    expect(screen.queryByText('写周报')).toBeNull()
    expect(api.deleteTodoTask).not.toHaveBeenCalled()

    const options = toastMock.mock.calls[0][1] as { action: { onClick: () => void } }
    act(() => options.action.onClick())
    expect(screen.getByText('写周报')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(6000))
    expect(api.deleteTodoTask).not.toHaveBeenCalled()
  })

  it('deletes the task after the undo window', async () => {
    api.deleteTodoTask.mockResolvedValue(undefined)
    renderPage()
    await screen.findByText('写周报')
    vi.useFakeTimers()

    fireEvent.click(screen.getByRole('button', { name: '删除任务 写周报' }))
    await act(async () => vi.advanceTimersByTime(5000))
    expect(api.deleteTodoTask).toHaveBeenCalledWith('1', 1)
  })

  it('edits a title with Enter and cancels with Escape', async () => {
    api.updateTodoTask.mockResolvedValue(task({ id: 1, title: '写月报' }))
    renderPage()
    fireEvent.click(await screen.findByText('写周报'))

    let input = screen.getByRole('textbox', { name: '编辑任务' })
    fireEvent.change(input, { target: { value: '随便' } })
    input.focus()
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.getByText('写周报')).toBeInTheDocument()
    expect(api.updateTodoTask).not.toHaveBeenCalled()

    fireEvent.click(screen.getByText('写周报'))
    input = screen.getByRole('textbox', { name: '编辑任务' })
    fireEvent.change(input, { target: { value: '写月报' } })
    input.focus()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(screen.getByText('写月报')).toBeInTheDocument()
    expect(api.updateTodoTask).toHaveBeenCalledTimes(1)
    expect(api.updateTodoTask).toHaveBeenCalledWith('1', 1, { title: '写月报' })
  })

  it('switches lists and remembers the selection', async () => {
    renderPage()
    await screen.findByText('写周报')
    const nav = screen.getByRole('navigation', { name: '待办列表' })
    fireEvent.click(within(nav).getByRole('button', { name: /生活/ }))

    expect(screen.getByRole('heading', { name: '生活' })).toBeInTheDocument()
    expect(screen.getByText('买牛奶')).toBeInTheDocument()
    expect(window.localStorage.getItem('todos:selected-list')).toBe('2')
  })

  it('focuses the add input with the n shortcut', async () => {
    renderPage()
    const input = await screen.findByRole('textbox', { name: '新任务' })
    fireEvent.keyDown(window, { key: 'n' })
    expect(input).toHaveFocus()
  })

  it('shows an empty state when the list has no tasks', async () => {
    api.fetchTodoLists.mockResolvedValue([makeList({ tasks: [] })])
    renderPage()
    expect(await screen.findByText('还没有任务，在上方输入后回车即可添加')).toBeInTheDocument()
  })

  it('sends parsed quick-add tokens to the API', async () => {
    api.createTodoTask.mockResolvedValue(
      task({ id: 20, title: '交房租', priority: 3, due_date: '2030-01-01', position: 5 })
    )
    renderPage()
    const input = await screen.findByRole('textbox', { name: '新任务' })
    fireEvent.change(input, { target: { value: '交房租 !高' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() =>
      expect(api.createTodoTask).toHaveBeenCalledWith('1', {
        title: '交房租',
        due_date: null,
        priority: 3,
      })
    )
    expect(await screen.findByText('高优先级')).toBeInTheDocument()
  })

  it('updates priority from the details popover and rolls back on failure', async () => {
    api.updateTodoTask.mockRejectedValueOnce(new Error('fail'))
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: '日期与优先级 写周报' }))
    fireEvent.click(screen.getByRole('button', { name: '优先级高' }))

    expect(api.updateTodoTask).toHaveBeenCalledWith('1', 1, { priority: 3 })
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '优先级无' })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
    )
  })

  it('does not offer the details popover for completed tasks', async () => {
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: /已完成 1/ }))
    expect(screen.queryByRole('button', { name: '日期与优先级 已交付' })).toBeNull()
    expect(screen.getByRole('button', { name: '删除任务 已交付' })).toBeInTheDocument()
  })
})
