import type { TodoList, TodoPriority, TodoTask } from '../types'

const DEFAULT_LIST_NAME = '网站'
const DEFAULT_LIST_DESCRIPTION = '自己开发'
const EMPTY_TASKS: TodoTask[] = []

export const SHOW_COMPLETED_STORAGE_KEY = 'todos:show-completed'

type TodoListWithTasks = Omit<TodoList, 'tasks'> & { tasks: TodoTask[] }

export type { TodoListWithTasks }

export function sortTasks(tasks: TodoTask[] | undefined): TodoTask[] {
  return [...(tasks ?? EMPTY_TASKS)].sort((a, b) => a.position - b.position)
}

export function normalizeList(list: TodoList): TodoListWithTasks {
  return {
    ...list,
    tasks: sortTasks(list.tasks),
  }
}

export function getDefaultListPayload(): {
  name: string
  description: string
} {
  return {
    name: DEFAULT_LIST_NAME,
    description: DEFAULT_LIST_DESCRIPTION,
  }
}

/** 乐观创建的任务使用负数临时 id，服务端返回后替换 */
export function isTempTaskId(id: number): boolean {
  return id < 0
}

export function createOptimisticTask(
  list: TodoListWithTasks,
  tempId: number,
  input: { title: string; due_date?: string | null; priority?: TodoPriority }
): TodoTask {
  const now = new Date().toISOString()
  const maxPosition = list.tasks.reduce((max, task) => Math.max(max, task.position), -1)

  return {
    id: tempId,
    todo_list_id: list.id,
    title: input.title,
    is_completed: false,
    due_date: input.due_date ?? null,
    priority: input.priority ?? 0,
    position: maxPosition + 1,
    created_at: now,
    updated_at: now,
  }
}

/**
 * 拆分为未完成 / 已完成两组，跳过待删除的任务。
 * settlingIds 中刚勾选完成的任务暂时留在未完成组，便于展示完成动画。
 */
export function splitTasks(
  tasks: TodoTask[],
  hiddenIds: ReadonlySet<number>,
  settlingIds: ReadonlySet<number> = new Set()
): { active: TodoTask[]; completed: TodoTask[] } {
  const active: TodoTask[] = []
  const completed: TodoTask[] = []

  for (const task of sortTasks(tasks)) {
    if (hiddenIds.has(task.id)) continue
    if (task.is_completed && !settlingIds.has(task.id)) {
      completed.push(task)
    } else {
      active.push(task)
    }
  }

  return { active, completed }
}

/** 按新顺序重写 position（未完成在前、已完成在后），并返回要提交给服务端的 id 顺序 */
export function applyTaskOrder(
  tasks: TodoTask[],
  orderedIds: number[]
): { tasks: TodoTask[]; persistedIds: number[] } {
  const rank = new Map(orderedIds.map((id, index) => [id, index]))
  const rest = sortTasks(tasks).filter(task => !rank.has(task.id))
  const ordered = [
    ...orderedIds
      .map(id => tasks.find(task => task.id === id))
      .filter((task): task is TodoTask => Boolean(task)),
    ...rest,
  ]
  const nextTasks = ordered.map((task, position) => ({ ...task, position }))

  return {
    tasks: nextTasks,
    persistedIds: nextTasks.map(task => task.id).filter(id => !isTempTaskId(id)),
  }
}

export function countOpenTasks(
  list: TodoListWithTasks,
  hiddenIds: ReadonlySet<number> = new Set()
): number {
  return list.tasks.filter(task => !task.is_completed && !hiddenIds.has(task.id)).length
}

export function readStoredValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStoredValue(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // 隐私模式等场景下忽略存储失败
  }
}
