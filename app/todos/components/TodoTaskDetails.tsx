'use client'

import { useState } from 'react'
import { addDays, nextMonday } from 'date-fns'
import { CalendarDays, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/helpers'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { TodoPriority, TodoTask } from '../types'
import { PRIORITY_OPTIONS, toDateKey } from '../utils/schedule'

export interface ScheduleChanges {
  due_date?: string | null
  priority?: TodoPriority
}

interface TodoTaskDetailsProps {
  task: TodoTask
  onChange: (changes: ScheduleChanges) => void
  onDelete?: () => void
  triggerClassName?: string
  disabled?: boolean
}

const chipClass =
  'focus-visible:ring-primary inline-flex h-9 items-center justify-center rounded-md border px-3 text-sm outline-none transition-colors focus-visible:ring-2'

/** 任务详情弹层：截止日期、优先级、删除 */
export function TodoTaskDetails({
  task,
  onChange,
  onDelete,
  triggerClassName,
  disabled,
}: TodoTaskDetailsProps) {
  const [open, setOpen] = useState(false)
  const title = task.title || '未命名'
  const today = new Date()
  const quickDates = [
    { label: '今天', value: toDateKey(today) },
    { label: '明天', value: toDateKey(addDays(today, 1)) },
    { label: '下周一', value: toDateKey(nextMonday(today)) },
  ]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={triggerClassName}
          aria-label={`日期与优先级 ${title}`}
          title="日期与优先级"
        >
          <CalendarDays className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-4 p-4">
        <fieldset className="space-y-2">
          <legend className="text-muted-foreground mb-2 text-xs font-medium">截止日期</legend>
          <div className="flex flex-wrap gap-2">
            {quickDates.map(option => (
              <button
                key={option.label}
                type="button"
                aria-pressed={task.due_date === option.value}
                onClick={() => onChange({ due_date: option.value })}
                className={cn(
                  chipClass,
                  task.due_date === option.value
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border hover:bg-muted'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              aria-label="选择截止日期"
              value={task.due_date ?? ''}
              onChange={event => onChange({ due_date: event.target.value || null })}
              className="border-border bg-background focus-visible:ring-primary h-9 min-w-0 flex-1 rounded-md border px-2 text-base focus-visible:ring-2 focus-visible:outline-none md:text-sm"
            />
            {task.due_date ? (
              <button
                type="button"
                onClick={() => onChange({ due_date: null })}
                className={cn(chipClass, 'border-border hover:bg-muted px-2')}
                aria-label="清除截止日期"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-muted-foreground mb-2 text-xs font-medium">优先级</legend>
          <div className="grid grid-cols-4 gap-1.5">
            {PRIORITY_OPTIONS.map(option => (
              <button
                key={option.value}
                type="button"
                aria-pressed={task.priority === option.value}
                aria-label={`优先级${option.label}`}
                onClick={() => onChange({ priority: option.value })}
                className={cn(
                  chipClass,
                  'px-0',
                  task.priority === option.value
                    ? 'border-primary bg-primary/10 font-medium'
                    : 'border-border hover:bg-muted',
                  option.className
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        {onDelete ? (
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onDelete()
            }}
            className="text-destructive hover:bg-destructive/10 focus-visible:ring-destructive/40 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md text-sm outline-none focus-visible:ring-2"
          >
            <Trash2 className="size-4" />
            删除任务
          </button>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
