'use client'

import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RotateCw,
  X,
  XCircle,
  Clock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/helpers'
import useUploadStore, { type UploadTask } from '../store/useUploadStore'
import { formatFileSize } from '../constants'

function StatusIcon({ task }: { task: UploadTask }) {
  switch (task.status) {
    case 'success':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" aria-hidden />
    case 'error':
      return <XCircle className="text-destructive h-4 w-4 shrink-0" aria-hidden />
    case 'uploading':
      return <Loader2 className="text-primary h-4 w-4 shrink-0 animate-spin" aria-hidden />
    default:
      return <Clock className="text-muted-foreground h-4 w-4 shrink-0" aria-hidden />
  }
}

function UploadRow({ task }: { task: UploadTask }) {
  const retry = useUploadStore(state => state.retry)
  const remove = useUploadStore(state => state.remove)

  return (
    <li className="flex items-center gap-2 py-2" data-status={task.status}>
      <StatusIcon task={task} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm" title={task.file.name}>
            {task.file.name}
          </span>
          <span className="text-muted-foreground shrink-0 text-xs">
            {task.status === 'uploading'
              ? `${task.progress}%`
              : task.status === 'pending'
                ? '等待中'
                : formatFileSize(task.file.size)}
          </span>
        </div>
        {task.status === 'error' ? (
          <p className="text-destructive truncate text-xs" role="alert">
            {task.error}
          </p>
        ) : (
          <div
            className="bg-muted mt-1 h-1 overflow-hidden rounded-full"
            role="progressbar"
            aria-label={`${task.file.name} 上传进度`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={task.progress}
          >
            <div
              className={cn(
                'h-full rounded-full transition-[width] duration-200',
                task.status === 'success' ? 'bg-green-500' : 'bg-primary'
              )}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        )}
      </div>
      {task.status === 'error' && task.retryable && (
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0"
          onClick={() => retry(task.id)}
          aria-label={`重试上传 ${task.file.name}`}
        >
          <RotateCw className="h-4 w-4" />
        </Button>
      )}
      {(task.status === 'error' || task.status === 'pending') && (
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0"
          onClick={() => remove(task.id)}
          aria-label={`移除 ${task.file.name}`}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </li>
  )
}

/** 全部上传成功后自动关闭面板的延迟 */
export const UPLOAD_PANEL_AUTO_CLOSE_MS = 4000

/** 上传队列面板：逐文件进度、失败原因与重试。 */
export default function UploadPanel() {
  const tasks = useUploadStore(state => state.tasks)
  const retryFailed = useUploadStore(state => state.retryFailed)
  const clearFinished = useUploadStore(state => state.clearFinished)
  const [collapsed, setCollapsed] = useState(false)

  const allSucceeded = tasks.length > 0 && tasks.every(t => t.status === 'success')

  // 全部成功后几秒自动收起，避免在手机上一直挡住列表；有失败时保留面板
  useEffect(() => {
    if (!allSucceeded) return
    const timer = window.setTimeout(clearFinished, UPLOAD_PANEL_AUTO_CLOSE_MS)
    return () => window.clearTimeout(timer)
  }, [allSucceeded, clearFinished])

  if (tasks.length === 0) return null

  const done = tasks.filter(t => t.status === 'success').length
  const failed = tasks.filter(t => t.status === 'error')
  const active = tasks.some(t => t.status === 'uploading' || t.status === 'pending')
  const retryableFailed = failed.filter(t => t.retryable).length

  const title = active
    ? `正在上传 ${done}/${tasks.length}`
    : failed.length > 0
      ? `${done} 个成功，${failed.length} 个失败`
      : `已上传 ${done} 个文件`

  return (
    <section
      aria-label="上传队列"
      className="bg-card fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 rounded-xl border shadow-lg sm:right-4 sm:left-auto sm:w-96"
    >
      <header className="flex items-center gap-1 border-b py-1 pr-1 pl-3">
        <h2 className="flex-1 truncate text-sm font-medium" aria-live="polite">
          {title}
        </h2>
        {!active && retryableFailed > 0 && (
          <Button variant="ghost" size="sm" className="h-9" onClick={retryFailed}>
            <RotateCw className="mr-1 h-4 w-4" />
            全部重试
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? '展开上传列表' : '收起上传列表'}
          aria-expanded={!collapsed}
        >
          {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
        {!active && (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={clearFinished}
            aria-label="关闭上传列表"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </header>
      {!collapsed && (
        <ul className="max-h-60 divide-y overflow-y-auto px-3">
          {tasks.map(task => (
            <UploadRow key={task.id} task={task} />
          ))}
        </ul>
      )}
    </section>
  )
}
