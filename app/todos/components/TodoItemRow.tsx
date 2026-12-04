'use client'

import { useRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Check, Circle, GripVertical, Trash2 } from 'lucide-react'
import { cn } from '@/lib/helpers'
import type { TodoTask } from '../types'
import { getPriorityOption } from '../utils/schedule'
import { TodoScheduleMeta } from './TodoScheduleMeta'
import { TodoTaskDetails, type ScheduleChanges } from './TodoTaskDetails'

interface TodoItemRowProps {
  task: TodoTask
  isCompleted: boolean
  onToggle: () => void
  /** 提交编辑（回车或失焦） */
  onTitleBlur: () => void
  /** 取消编辑（Esc） */
  onCancelEdit?: () => void
  isEditing: boolean
  onStartEdit: () => void
  editTitle: string
  onEditTitleChange: (value: string) => void
  onDelete?: () => void
  isDeleting?: boolean
  /** 是否可拖拽排序（已完成任务不可拖拽） */
  sortable?: boolean
  /** 乐观添加、尚未保存到服务端 */
  isPending?: boolean
  /** 提供时显示「日期与优先级」弹层；移动端删除入口也收进弹层 */
  onScheduleChange?: (changes: ScheduleChanges) => void
}

const iconButtonClass =
  'text-muted-foreground inline-flex size-10 shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 md:size-8'

export function TodoItemRow({
  task,
  isCompleted,
  onToggle,
  onTitleBlur,
  onCancelEdit,
  isEditing,
  onStartEdit,
  editTitle,
  onEditTitleChange,
  onDelete,
  isDeleting = false,
  sortable = true,
  isPending = false,
  onScheduleChange,
}: TodoItemRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: !sortable || isPending,
  })
  const cancelledRef = useRef(false)

  const style = { transform: CSS.Transform.toString(transform), transition }
  const title = task.title || '未命名'

  const handleBlur = () => {
    if (cancelledRef.current) {
      cancelledRef.current = false
      onCancelEdit?.()
      return
    }
    onTitleBlur()
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-completed={isCompleted ? 'true' : undefined}
      className={cn(
        'group relative flex min-h-12 items-center gap-1 rounded-lg pr-1 transition-[background-color,opacity] md:min-h-10',
        'hover:bg-muted/40 focus-within:bg-muted/40',
        isDragging && 'bg-background z-10 opacity-80 shadow-lg',
        isPending && 'opacity-60'
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={isPending}
        className={cn(iconButtonClass, 'hover:text-foreground focus-visible:ring-primary -ml-2')}
        aria-label={isCompleted ? `标记未完成：${title}` : `标记完成：${title}`}
        aria-pressed={isCompleted}
      >
        {isCompleted ? (
          <span className="bg-primary text-primary-foreground animate-in zoom-in-50 inline-flex size-5 items-center justify-center rounded-full duration-200">
            <Check className="size-3.5" strokeWidth={3} />
          </span>
        ) : (
          <Circle
            className={cn(
              'size-5',
              task.priority > 0 && getPriorityOption(task.priority).className
            )}
            strokeWidth={task.priority > 0 ? 2.5 : 2}
          />
        )}
      </button>
      <div className="min-w-0 flex-1">
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={event => onEditTitleChange(event.target.value)}
            onBlur={handleBlur}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return
              if (event.key === 'Enter') {
                event.preventDefault()
                event.currentTarget.blur()
              } else if (event.key === 'Escape') {
                event.preventDefault()
                cancelledRef.current = true
                event.currentTarget.blur()
              }
            }}
            className="w-full bg-transparent py-1.5 text-base outline-none md:text-sm"
            autoFocus
            maxLength={1000}
            aria-label="编辑任务"
          />
        ) : (
          <button
            type="button"
            onClick={onStartEdit}
            disabled={isPending}
            title="点击编辑"
            className={cn(
              'focus-visible:ring-primary w-full rounded py-1.5 text-left text-base break-words outline-none transition-colors focus-visible:ring-2 md:text-sm',
              isCompleted && 'text-muted-foreground line-through decoration-1'
            )}
          >
            {title}
          </button>
        )}
        {!isEditing ? (
          <TodoScheduleMeta
            dueDate={task.due_date}
            priority={task.priority}
            muted={isCompleted}
            className="-mt-1 pb-1.5"
          />
        ) : null}
      </div>
      {onScheduleChange && !isEditing ? (
        <TodoTaskDetails
          task={task}
          onChange={onScheduleChange}
          onDelete={onDelete}
          disabled={isPending}
          triggerClassName={cn(
            iconButtonClass,
            'hover:text-foreground focus-visible:ring-primary data-[state=open]:text-foreground',
            'md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 md:data-[state=open]:opacity-100',
            (task.due_date || task.priority > 0) && 'md:opacity-60'
          )}
        />
      ) : null}
      {onDelete && !isEditing ? (
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting || isPending}
          className={cn(
            iconButtonClass,
            'hover:text-destructive hover:bg-destructive/10 focus-visible:ring-destructive/40 disabled:opacity-50',
            'md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100',
            // 移动端删除入口收进详情弹层，给标题留出空间
            onScheduleChange && 'hidden md:inline-flex'
          )}
          aria-label={`删除任务 ${title}`}
          title="删除任务"
        >
          <Trash2 className="size-4" />
        </button>
      ) : null}
      {sortable && !isEditing ? (
        <button
          type="button"
          className={cn(
            iconButtonClass,
            'hover:text-foreground focus-visible:ring-primary cursor-grab touch-none active:cursor-grabbing',
            'md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100'
          )}
          aria-label={`拖动排序 ${title}`}
          title="拖动排序"
          disabled={isPending}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
      ) : null}
    </div>
  )
}
