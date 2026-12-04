import { describe, it, expect } from 'vitest'
import {
  sortTasks,
  normalizeList,
  getDefaultListPayload,
  splitTasks,
  applyTaskOrder,
  createOptimisticTask,
  isTempTaskId,
  countOpenTasks,
  type TodoListWithTasks,
} from '../todoHelpers'
import type { TodoList, TodoTask } from '../../types'

const makeTask = (overrides: Partial<TodoTask> = {}): TodoTask => ({
  id: 1,
  todo_list_id: 1,
  title: 'Task 1',
  is_completed: false,
  due_date: null,
  priority: 0,
  position: 1,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  ...overrides,
})

const makeList = (overrides: Partial<TodoList> = {}): TodoList => ({
  id: 1,
  user_id: 1,
  name: 'My List',
  description: 'A test list',
  position: 1,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  ...overrides,
})

describe('sortTasks', () => {
  it('should sort tasks by position ascending', () => {
    const tasks = [
      makeTask({ id: 1, position: 3 }),
      makeTask({ id: 2, position: 1 }),
      makeTask({ id: 3, position: 2 }),
    ]
    const sorted = sortTasks(tasks)
    expect(sorted.map(t => t.id)).toEqual([2, 3, 1])
  })

  it('should return empty array for undefined', () => {
    expect(sortTasks(undefined)).toEqual([])
  })

  it('should return empty array for empty array', () => {
    expect(sortTasks([])).toEqual([])
  })

  it('should not mutate original array', () => {
    const tasks = [makeTask({ id: 1, position: 2 }), makeTask({ id: 2, position: 1 })]
    sortTasks(tasks)
    expect(tasks[0].id).toBe(1) // original order preserved
  })

  it('should handle single task', () => {
    const tasks = [makeTask({ id: 1, position: 5 })]
    const sorted = sortTasks(tasks)
    expect(sorted).toHaveLength(1)
    expect(sorted[0].position).toBe(5)
  })
})

describe('normalizeList', () => {
  it('should sort tasks in the list', () => {
    const list = makeList({
      tasks: [makeTask({ id: 1, position: 2 }), makeTask({ id: 2, position: 1 })],
    })
    const normalized = normalizeList(list)
    expect((normalized as TodoListWithTasks).tasks.map(t => t.id)).toEqual([2, 1])
  })

  it('should handle list without tasks', () => {
    const list = makeList()
    const normalized = normalizeList(list)
    expect((normalized as TodoListWithTasks).tasks).toEqual([])
  })

  it('should preserve list properties', () => {
    const list = makeList({ name: 'Custom', description: 'Desc' })
    const normalized = normalizeList(list)
    expect(normalized.name).toBe('Custom')
    expect(normalized.description).toBe('Desc')
  })
})

describe('getDefaultListPayload', () => {
  it('should return default name and description', () => {
    const payload = getDefaultListPayload()
    expect(payload.name).toBe('网站')
    expect(payload.description).toBe('自己开发')
  })

  it('should return plain object with correct shape', () => {
    const payload = getDefaultListPayload()
    expect(payload).toEqual({ name: '网站', description: '自己开发' })
  })
})

describe('splitTasks', () => {
  const tasks = [
    makeTask({ id: 1, position: 2 }),
    makeTask({ id: 2, position: 0, is_completed: true }),
    makeTask({ id: 3, position: 1 }),
    makeTask({ id: 4, position: 3, is_completed: true }),
  ]

  it('splits by completion and keeps position order', () => {
    const { active, completed } = splitTasks(tasks, new Set())
    expect(active.map(t => t.id)).toEqual([3, 1])
    expect(completed.map(t => t.id)).toEqual([2, 4])
  })

  it('skips hidden tasks', () => {
    const { active, completed } = splitTasks(tasks, new Set([1, 2]))
    expect(active.map(t => t.id)).toEqual([3])
    expect(completed.map(t => t.id)).toEqual([4])
  })

  it('keeps settling (just completed) tasks in the active group', () => {
    const { active } = splitTasks(tasks, new Set(), new Set([4]))
    expect(active.map(t => t.id)).toEqual([3, 1, 4])
  })
})

describe('applyTaskOrder', () => {
  it('rewrites positions and excludes temp ids from persisted order', () => {
    const tasks = [
      makeTask({ id: 1, position: 0 }),
      makeTask({ id: 2, position: 1 }),
      makeTask({ id: -1, position: 2 }),
    ]
    const result = applyTaskOrder(tasks, [2, 1, -1])
    expect(result.tasks.map(t => [t.id, t.position])).toEqual([
      [2, 0],
      [1, 1],
      [-1, 2],
    ])
    expect(result.persistedIds).toEqual([2, 1])
  })

  it('appends tasks missing from the order at the end', () => {
    const tasks = [makeTask({ id: 1, position: 0 }), makeTask({ id: 2, position: 1 })]
    expect(applyTaskOrder(tasks, [2]).persistedIds).toEqual([2, 1])
  })
})

describe('createOptimisticTask / isTempTaskId / countOpenTasks', () => {
  const list: TodoListWithTasks = {
    id: 7,
    user_id: 1,
    name: 'L',
    description: null,
    position: 0,
    created_at: '',
    updated_at: '',
    tasks: [makeTask({ id: 1, position: 4 }), makeTask({ id: 2, is_completed: true })],
  }

  it('creates a temp task after the last position', () => {
    const task = createOptimisticTask(list, -3, { title: 'New' })
    expect(task).toMatchObject({ id: -3, todo_list_id: 7, title: 'New', position: 5 })
    expect(isTempTaskId(task.id)).toBe(true)
    expect(isTempTaskId(1)).toBe(false)
  })

  it('counts open tasks', () => {
    expect(countOpenTasks(list)).toBe(1)
    expect(countOpenTasks(list, new Set([1]))).toBe(0)
  })
})
