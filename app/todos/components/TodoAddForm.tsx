'use client'

import { forwardRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { parseQuickAdd, type ParsedQuickAdd } from '../utils/schedule'
import { TodoScheduleMeta } from './TodoScheduleMeta'

interface TodoAddFormProps {
  onAdd: (input: ParsedQuickAdd) => void
  disabled?: boolean
}

/**
 * 快速添加：回车即提交，输入框保持焦点且不被禁用，可连续录入多条。
 */
export const TodoAddForm = forwardRef<HTMLInputElement, TodoAddFormProps>(function TodoAddForm(
  { onAdd, disabled = false },
  ref
) {
  const [title, setTitle] = useState('')

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() || disabled) return
    onAdd(parseQuickAdd(title))
    setTitle('')
  }

  const parsed = title.trim() ? parseQuickAdd(title) : null
  const hasSchedule = Boolean(parsed && (parsed.due_date || parsed.priority > 0))

  return (
    <form onSubmit={handleSubmit} className="space-y-1.5">
      <div className="flex gap-2">
        <input
          ref={ref}
          type="text"
          value={title}
          onChange={event => setTitle(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Escape' && title) {
              event.preventDefault()
              setTitle('')
            }
          }}
          placeholder="添加任务，回车保存"
          aria-label="新任务"
          enterKeyHint="done"
          maxLength={1000}
          className="border-border bg-background/80 focus-visible:ring-primary h-11 min-w-0 flex-1 rounded-lg border px-3 text-base focus-visible:ring-2 focus-visible:outline-none md:h-10 md:text-sm"
        />
        <Button
          type="submit"
          className="h-11 shrink-0 px-4 md:h-10"
          disabled={disabled || !title.trim()}
        >
          <Plus className="size-4" />
          <span>添加</span>
        </Button>
      </div>
      {hasSchedule && parsed ? (
        <div aria-live="polite" className="flex items-center gap-2 px-1">
          <span className="text-muted-foreground text-xs">将添加：</span>
          <TodoScheduleMeta dueDate={parsed.due_date} priority={parsed.priority} />
        </div>
      ) : (
        <p className="text-muted-foreground hidden px-1 text-xs md:block">
          可在末尾加「明天」「周五」设截止日期，「!高」设优先级；按 n 快速聚焦
        </p>
      )}
    </form>
  )
})
