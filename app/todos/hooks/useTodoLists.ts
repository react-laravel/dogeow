'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import useSWR from 'swr'
import { toast } from 'sonner'
import {
  createTodoList,
  createTodoTask,
  deleteTodoList,
  deleteTodoTask,
  fetchTodoList,
  fetchTodoLists,
  reorderTodoTasks,
  updateTodoList,
  updateTodoTask,
  type TodoTaskInput,
} from '../api'
import type { TodoPriority, TodoTask } from '../types'
import {
  applyTaskOrder,
  createOptimisticTask,
  getDefaultListPayload,
  isTempTaskId,
  normalizeList,
  readStoredValue,
  writeStoredValue,
  type TodoListWithTasks,
} from '../utils/todoHelpers'

export const SELECTED_LIST_STORAGE_KEY = 'todos:selected-list'
/** 删除任务后可撤销的时间窗口 */
export const DELETE_UNDO_MS = 5000
/** 勾选完成后在原位停留的时间，用于完成动画 */
export const COMPLETE_SETTLE_MS = 450

async function loadTodoLists(): Promise<TodoListWithTasks[]> {
  let nextLists = (await fetchTodoLists()).map(normalizeList)

  if (nextLists.length === 0) {
    const createdList = await createTodoList(getDefaultListPayload())
    nextLists = [normalizeList(await fetchTodoList(String(createdList.id)))]
  }

  if (nextLists.length === 0) {
    throw new Error('初始化待办列表失败')
  }

  return nextLists
}

interface PendingDelete {
  listId: number
  taskIds: number[]
  timer: ReturnType<typeof setTimeout>
}

export function useTodoLists(enabled: boolean) {
  const {
    data: lists = [],
    error,
    isLoading,
    mutate,
  } = useSWR<TodoListWithTasks[]>(enabled ? '/todos' : null, loadTodoLists, {
    revalidateOnFocus: false,
  })

  const [selectedListId, setSelectedListId] = useState<number | null>(() => {
    const stored = Number(readStoredValue(SELECTED_LIST_STORAGE_KEY))
    return Number.isFinite(stored) && stored > 0 ? stored : null
  })
  const [hiddenTaskIds, setHiddenTaskIds] = useState<Set<number>>(() => new Set())
  const [settlingTaskIds, setSettlingTaskIds] = useState<Set<number>>(() => new Set())
  const tempIdRef = useRef(0)
  /** 串行提交新建请求，避免连续回车时并发写入同一列表 */
  const createQueueRef = useRef<Promise<unknown>>(Promise.resolve())
  const pendingDeletesRef = useRef(new Map<number, PendingDelete>())
  const deleteBatchIdRef = useRef(0)

  const list = useMemo(
    () => lists.find(item => item.id === selectedListId) ?? lists[0] ?? null,
    [lists, selectedListId]
  )

  const loadError = error instanceof Error ? error.message : error ? '加载待办失败' : null

  const updateList = useCallback(
    (listId: number, updater: (prev: TodoListWithTasks) => TodoListWithTasks) => {
      void mutate(
        prev =>
          prev?.map(item => (item.id === listId ? normalizeList(updater(item)) : item)) ?? prev,
        { revalidate: false }
      )
    },
    [mutate]
  )

  const replaceTask = useCallback(
    (listId: number, taskId: number, next: TodoTask | ((task: TodoTask) => TodoTask)) => {
      updateList(listId, prev => ({
        ...prev,
        tasks: prev.tasks.map(task =>
          task.id === taskId ? (typeof next === 'function' ? next(task) : next) : task
        ),
      }))
    },
    [updateList]
  )

  const setHidden = useCallback((ids: number[], hidden: boolean) => {
    setHiddenTaskIds(prev => {
      const next = new Set(prev)
      ids.forEach(id => (hidden ? next.add(id) : next.delete(id)))
      return next
    })
  }, [])

  const selectList = useCallback((listId: number) => {
    setSelectedListId(listId)
    writeStoredValue(SELECTED_LIST_STORAGE_KEY, String(listId))
  }, [])

  const reload = useCallback(async () => {
    await mutate()
  }, [mutate])

  const addTask = useCallback(
    async (input: TodoTaskInput) => {
      if (!list) return
      const nextTitle = input.title.trim()
      if (!nextTitle) return
      const payload: TodoTaskInput = { ...input, title: nextTitle }

      tempIdRef.current -= 1
      const tempId = tempIdRef.current
      const listId = list.id
      updateList(listId, prev => ({
        ...prev,
        tasks: [...prev.tasks, createOptimisticTask(prev, tempId, payload)],
      }))

      try {
        const request = createQueueRef.current
          .catch(() => undefined)
          .then(() => createTodoTask(String(listId), payload))
        createQueueRef.current = request
        const created = await request
        replaceTask(listId, tempId, created)
      } catch {
        updateList(listId, prev => ({
          ...prev,
          tasks: prev.tasks.filter(task => task.id !== tempId),
        }))
      }
    },
    [list, replaceTask, updateList]
  )

  /** 乐观更新完成状态，失败时回滚；返回是否成功 */
  const applyCompleted = useCallback(
    async (task: TodoTask, isCompleted: boolean): Promise<boolean> => {
      if (!list || isTempTaskId(task.id)) return false
      const listId = list.id

      replaceTask(listId, task.id, current => ({ ...current, is_completed: isCompleted }))
      if (isCompleted) {
        setSettlingTaskIds(prev => new Set(prev).add(task.id))
        setTimeout(() => {
          setSettlingTaskIds(prev => {
            const next = new Set(prev)
            next.delete(task.id)
            return next
          })
        }, COMPLETE_SETTLE_MS)
      }

      try {
        const updated = await updateTodoTask(String(listId), task.id, {
          is_completed: isCompleted,
        })
        replaceTask(listId, task.id, updated)
        return true
      } catch {
        replaceTask(listId, task.id, current => ({ ...current, is_completed: !isCompleted }))
        return false
      }
    },
    [list, replaceTask]
  )

  const setTaskCompleted = useCallback(
    async (task: TodoTask, isCompleted: boolean) => {
      const ok = await applyCompleted(task, isCompleted)
      if (!ok || !isCompleted) return

      toast.success(`已完成「${task.title}」`, {
        action: {
          label: '撤销',
          onClick: () => void applyCompleted({ ...task, is_completed: true }, false),
        },
      })
    },
    [applyCompleted]
  )

  const toggleTask = useCallback(
    (task: TodoTask) => setTaskCompleted(task, !task.is_completed),
    [setTaskCompleted]
  )

  const renameTask = useCallback(
    async (task: TodoTask, title: string) => {
      if (!list || isTempTaskId(task.id)) return
      const nextTitle = title.trim()
      if (!nextTitle || nextTitle === task.title) return
      const listId = list.id

      replaceTask(listId, task.id, current => ({ ...current, title: nextTitle }))
      try {
        const updated = await updateTodoTask(String(listId), task.id, { title: nextTitle })
        replaceTask(listId, task.id, updated)
      } catch {
        replaceTask(listId, task.id, current => ({ ...current, title: task.title }))
      }
    },
    [list, replaceTask]
  )

  /** 更新截止日期 / 优先级，乐观更新并在失败时回滚 */
  const updateSchedule = useCallback(
    async (task: TodoTask, changes: { due_date?: string | null; priority?: TodoPriority }) => {
      if (!list || isTempTaskId(task.id)) return
      const listId = list.id
      const previous = { due_date: task.due_date, priority: task.priority }

      replaceTask(listId, task.id, current => ({ ...current, ...changes }))
      try {
        const updated = await updateTodoTask(String(listId), task.id, changes)
        replaceTask(listId, task.id, updated)
      } catch {
        replaceTask(listId, task.id, current => ({ ...current, ...previous }))
      }
    },
    [list, replaceTask]
  )

  const commitDelete = useCallback(
    async (batchId: number) => {
      const pending = pendingDeletesRef.current.get(batchId)
      if (!pending) return
      pendingDeletesRef.current.delete(batchId)
      clearTimeout(pending.timer)

      const results = await Promise.allSettled(
        pending.taskIds.map(taskId => deleteTodoTask(String(pending.listId), taskId))
      )
      const deletedIds = pending.taskIds.filter((_, index) => results[index].status === 'fulfilled')

      updateList(pending.listId, prev => ({
        ...prev,
        tasks: prev.tasks.filter(task => !deletedIds.includes(task.id)),
      }))
      setHidden(pending.taskIds, false)
    },
    [setHidden, updateList]
  )

  /** 先隐藏任务并给出撤销入口，超时后才真正删除 */
  const deleteTasks = useCallback(
    (tasks: TodoTask[]) => {
      if (!list) return
      const taskIds = tasks.map(task => task.id).filter(id => !isTempTaskId(id))
      if (taskIds.length === 0) return

      deleteBatchIdRef.current += 1
      const batchId = deleteBatchIdRef.current
      const timer = setTimeout(() => void commitDelete(batchId), DELETE_UNDO_MS)
      pendingDeletesRef.current.set(batchId, { listId: list.id, taskIds, timer })
      setHidden(taskIds, true)

      const message =
        tasks.length === 1 ? `已删除「${tasks[0].title}」` : `已删除 ${taskIds.length} 项`
      toast(message, {
        duration: DELETE_UNDO_MS,
        action: {
          label: '撤销',
          onClick: () => {
            const pending = pendingDeletesRef.current.get(batchId)
            if (!pending) return
            clearTimeout(pending.timer)
            pendingDeletesRef.current.delete(batchId)
            setHidden(taskIds, false)
          },
        },
      })
    },
    [commitDelete, list, setHidden]
  )

  // 离开页面时立即提交尚在撤销窗口内的删除
  useEffect(() => {
    const pendingDeletes = pendingDeletesRef.current
    return () => {
      pendingDeletes.forEach(pending => {
        clearTimeout(pending.timer)
        pending.taskIds.forEach(taskId => {
          void deleteTodoTask(String(pending.listId), taskId).catch(() => undefined)
        })
      })
      pendingDeletes.clear()
    }
  }, [])

  const reorderTasks = useCallback(
    async (orderedIds: number[]) => {
      if (!list) return
      const listId = list.id
      const { tasks, persistedIds } = applyTaskOrder(list.tasks, orderedIds)

      updateList(listId, prev => ({ ...prev, tasks }))
      try {
        const updated = await reorderTodoTasks(String(listId), persistedIds)
        // 期间可能有乐观添加的任务，保留它们
        updateList(listId, prev => {
          const temps = prev.tasks.filter(task => isTempTaskId(task.id))
          return { ...normalizeList(updated), tasks: [...normalizeList(updated).tasks, ...temps] }
        })
      } catch {
        await mutate()
      }
    },
    [list, mutate, updateList]
  )

  const createList = useCallback(
    async (name: string) => {
      const created = await createTodoList({ name: name.trim() })
      await mutate(prev => [...(prev ?? []), normalizeList({ ...created, tasks: [] })], {
        revalidate: false,
      })
      selectList(created.id)
    },
    [mutate, selectList]
  )

  const renameList = useCallback(
    async (name: string) => {
      if (!list) return
      const updated = await updateTodoList(String(list.id), { name: name.trim() })
      updateList(list.id, prev => ({
        ...prev,
        name: updated.name,
        description: updated.description,
      }))
    },
    [list, updateList]
  )

  const deleteList = useCallback(async () => {
    if (!list) return
    const index = lists.findIndex(item => item.id === list.id)
    const fallback = lists[index + 1] ?? lists[index - 1] ?? null

    await deleteTodoList(String(list.id))
    if (fallback) selectList(fallback.id)
    await mutate()
  }, [list, lists, mutate, selectList])

  return {
    lists,
    list,
    isLoading,
    loadError,
    hiddenTaskIds,
    settlingTaskIds,
    reload,
    selectList,
    addTask,
    toggleTask,
    renameTask,
    updateSchedule,
    deleteTasks,
    reorderTasks,
    createList,
    renameList,
    deleteList,
  }
}
