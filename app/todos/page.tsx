'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { ChevronDown, ClipboardList, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import type { TodoTask } from './types'
import { TodoItemRow } from './components/TodoItemRow'
import { TodoAddForm } from './components/TodoAddForm'
import { TodoListSwitcher } from './components/TodoListSwitcher'
import { TodoListNameDialog } from './components/TodoListNameDialog'
import { useTodoLists } from './hooks/useTodoLists'
import {
  SHOW_COMPLETED_STORAGE_KEY,
  isTempTaskId,
  readStoredValue,
  splitTasks,
  writeStoredValue,
} from './utils/todoHelpers'
import { PageContainer, PageHeader } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import useAuthStore from '@/stores/authStore'

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export default function TodosPage() {
  const { isAuthenticated, loading: authLoading } = useAuthStore()
  const todo = useTodoLists(!authLoading && isAuthenticated)
  const { list, lists } = todo
  const addInputRef = useRef<HTMLInputElement>(null)
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [renameDialogOpen, setRenameDialogOpen] = useState(false)
  const [isDeletingList, setIsDeletingList] = useState(false)
  const [showCompleted, setShowCompleted] = useState(
    () => readStoredValue(SHOW_COMPLETED_STORAGE_KEY) === 'true'
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // 快捷键 n：聚焦添加输入框
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key !== 'n' || event.metaKey || event.ctrlKey || event.altKey) return
      if (isTypingTarget(event.target)) return
      event.preventDefault()
      addInputRef.current?.focus()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const { active, completed } = splitTasks(
    list?.tasks ?? [],
    todo.hiddenTaskIds,
    todo.settlingTaskIds
  )

  const toggleShowCompleted = () => {
    setShowCompleted(prev => {
      writeStoredValue(SHOW_COMPLETED_STORAGE_KEY, String(!prev))
      return !prev
    })
  }

  const handleStartEdit = useCallback((task: TodoTask) => {
    setEditingTaskId(task.id)
    setEditTitle(task.title)
  }, [])

  const handleCommitEdit = (task: TodoTask) => {
    setEditingTaskId(null)
    void todo.renameTask(task, editTitle)
  }

  const handleDeleteList = async () => {
    if (isDeletingList) return
    setIsDeletingList(true)
    try {
      await todo.deleteList()
      setDeleteDialogOpen(false)
    } finally {
      setIsDeletingList(false)
    }
  }

  const onDragEnd = (event: DragEndEvent) => {
    const { active: dragged, over } = event
    if (!over || dragged.id === over.id) return
    const oldIndex = active.findIndex(task => task.id === dragged.id)
    const newIndex = active.findIndex(task => task.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    const reordered = arrayMove(active, oldIndex, newIndex)
    void todo.reorderTasks([...reordered, ...completed].map(task => task.id))
  }

  const renderRow = (task: TodoTask, sortable: boolean) => (
    <li key={task.id}>
      <TodoItemRow
        task={task}
        isCompleted={task.is_completed}
        onToggle={() => void todo.toggleTask(task)}
        onTitleBlur={() => handleCommitEdit(task)}
        onCancelEdit={() => setEditingTaskId(null)}
        isEditing={editingTaskId === task.id}
        onStartEdit={() => handleStartEdit(task)}
        editTitle={editingTaskId === task.id ? editTitle : ''}
        onEditTitleChange={setEditTitle}
        onDelete={() => todo.deleteTasks([task])}
        sortable={sortable}
        isPending={isTempTaskId(task.id)}
        onScheduleChange={
          task.is_completed ? undefined : changes => void todo.updateSchedule(task, changes)
        }
      />
    </li>
  )

  if (authLoading || todo.isLoading) {
    return (
      <PageContainer maxWidth="2xl">
        <div aria-busy="true" aria-label="加载中" className="space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-11 w-full" />
          {[0, 1, 2].map(i => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </PageContainer>
    )
  }

  if (todo.loadError || !list) {
    return (
      <PageContainer maxWidth="2xl">
        <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
          <p className="text-muted-foreground text-sm">{todo.loadError ?? '暂无待办列表'}</p>
          <Button onClick={() => void todo.reload()}>重试</Button>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer maxWidth="2xl">
      <PageHeader
        title={list.name}
        description={list.description ?? undefined}
        singleLine
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="列表操作" className="size-10">
                <MoreHorizontal className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setRenameDialogOpen(true)}>
                <Pencil className="size-4" />
                重命名列表
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => setDeleteDialogOpen(true)}>
                <Trash2 className="size-4" />
                删除列表
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      <TodoListSwitcher
        lists={lists}
        activeListId={list.id}
        onSelect={todo.selectList}
        onCreate={() => setCreateDialogOpen(true)}
        hiddenTaskIds={todo.hiddenTaskIds}
      />

      <section className="mb-4">
        <TodoAddForm ref={addInputRef} onAdd={input => void todo.addTask(input)} />
      </section>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <section aria-label="待办事项">
          {active.length === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center gap-2 py-10 text-center text-sm">
              <ClipboardList className="size-8 opacity-60" aria-hidden />
              <p>
                {completed.length > 0
                  ? '都完成了，休息一下吧'
                  : '还没有任务，在上方输入后回车即可添加'}
              </p>
            </div>
          ) : (
            <SortableContext items={active.map(t => t.id)} strategy={verticalListSortingStrategy}>
              <ul className="divide-border/60 divide-y">{active.map(t => renderRow(t, true))}</ul>
            </SortableContext>
          )}
        </section>

        {completed.length > 0 ? (
          <section className="mt-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={toggleShowCompleted}
                aria-expanded={showCompleted}
                className="text-muted-foreground hover:text-foreground inline-flex h-10 items-center gap-1 text-sm"
              >
                <ChevronDown
                  className={`size-4 transition-transform ${showCompleted ? '' : '-rotate-90'}`}
                />
                已完成 {completed.length}
              </button>
              {showCompleted ? (
                <Button variant="ghost" size="sm" onClick={() => todo.deleteTasks(completed)}>
                  清除已完成
                </Button>
              ) : null}
            </div>
            {showCompleted ? (
              <SortableContext items={completed.map(t => t.id)} disabled>
                <ul className="divide-border/60 divide-y">
                  {completed.map(t => renderRow(t, false))}
                </ul>
              </SortableContext>
            ) : null}
          </section>
        ) : null}
      </DndContext>

      <TodoListNameDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        title="新建列表"
        submitText="创建"
        onSubmit={todo.createList}
      />
      <TodoListNameDialog
        open={renameDialogOpen}
        onOpenChange={setRenameDialogOpen}
        title="重命名列表"
        initialName={list.name}
        submitText="保存"
        onSubmit={todo.renameList}
      />
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={`删除「${list.name}」列表？`}
        description="删除后，该列表下的所有任务也将一并删除。"
        confirmText={isDeletingList ? '删除中…' : '删除'}
        onConfirm={() => void handleDeleteList()}
      />
    </PageContainer>
  )
}
