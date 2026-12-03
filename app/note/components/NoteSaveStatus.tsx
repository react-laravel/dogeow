import { memo } from 'react'
import { AlertCircle, Check, CircleDot, Loader2 } from 'lucide-react'
import { cn } from '@/lib/helpers'

export type NoteSaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export function getNoteSaveStatusLabel(state: NoteSaveState, lastSavedAt?: Date | null): string {
  switch (state) {
    case 'dirty':
      return '未保存'
    case 'saving':
      return '保存中…'
    case 'saved':
      return lastSavedAt ? `已保存 ${formatTime(lastSavedAt)}` : '已保存'
    case 'error':
      return '保存失败，请重试'
    default:
      return ''
  }
}

interface NoteSaveStatusProps {
  state: NoteSaveState
  lastSavedAt?: Date | null
  wordCount?: number
  className?: string
}

/** 编辑器保存状态 + 字数，使用 aria-live 让读屏用户也能感知保存结果 */
export const NoteSaveStatus = memo<NoteSaveStatusProps>(
  ({ state, lastSavedAt, wordCount, className }) => {
    const label = getNoteSaveStatusLabel(state, lastSavedAt)
    const Icon =
      state === 'saving'
        ? Loader2
        : state === 'saved'
          ? Check
          : state === 'error'
            ? AlertCircle
            : state === 'dirty'
              ? CircleDot
              : null

    return (
      <div
        className={cn(
          'flex min-w-0 items-center gap-2 text-xs text-muted-foreground',
          state === 'error' && 'text-destructive',
          className
        )}
      >
        <span role="status" aria-live="polite" className="flex min-w-0 items-center gap-1">
          {Icon && (
            <Icon
              aria-hidden
              className={cn(
                'size-3.5 shrink-0',
                state === 'saving' && 'animate-spin',
                state === 'dirty' && 'text-amber-500'
              )}
            />
          )}
          <span className="truncate">{label}</span>
        </span>
        {typeof wordCount === 'number' && wordCount > 0 && (
          <span className="shrink-0 tabular-nums">
            {label ? '· ' : ''}
            {wordCount} 字
          </span>
        )}
      </div>
    )
  }
)

NoteSaveStatus.displayName = 'NoteSaveStatus'

export default NoteSaveStatus
