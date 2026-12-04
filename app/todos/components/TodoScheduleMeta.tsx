'use client'

import { CalendarDays, Flag } from 'lucide-react'
import { cn } from '@/lib/helpers'
import type { TodoPriority } from '../types'
import { describeDueDate, getPriorityOption, type DueTone } from '../utils/schedule'

const TONE_CLASS: Record<DueTone, string> = {
  overdue: 'text-red-500',
  today: 'text-emerald-500',
  soon: 'text-amber-500',
  later: 'text-muted-foreground',
}

interface TodoScheduleMetaProps {
  dueDate: string | null
  priority: TodoPriority
  /** 已完成任务不再强调逾期 */
  muted?: boolean
  className?: string
}

/** 任务标题下方的截止日期与优先级标记 */
export function TodoScheduleMeta({ dueDate, priority, muted, className }: TodoScheduleMetaProps) {
  if (!dueDate && priority === 0) return null

  const due = dueDate ? describeDueDate(dueDate) : null
  const priorityOption = getPriorityOption(priority)

  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs', className)}>
      {due ? (
        <span
          className={cn(
            'inline-flex items-center gap-1',
            muted ? 'text-muted-foreground' : TONE_CLASS[due.tone]
          )}
        >
          <CalendarDays className="size-3.5" aria-hidden />
          <span>
            {due.tone === 'overdue' && !muted ? '已逾期 · ' : ''}
            {due.label}
          </span>
        </span>
      ) : null}
      {priority > 0 ? (
        <span
          className={cn(
            'inline-flex items-center gap-1',
            muted ? 'text-muted-foreground' : priorityOption.className
          )}
        >
          <Flag className="size-3.5" aria-hidden />
          <span>{priorityOption.label}优先级</span>
        </span>
      ) : null}
    </div>
  )
}
