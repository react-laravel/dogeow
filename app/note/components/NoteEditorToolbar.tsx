import React, { memo } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Save, Loader2, Lock, Unlock, ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/helpers'
import { NoteSaveStatus, type NoteSaveState } from './NoteSaveStatus'

interface NoteEditorToolbarProps {
  title: string
  isPrivate: boolean
  isSaving: boolean
  onTitleChange: (value: string) => void
  onSave: () => void
  onTogglePrivacy: () => void
  className?: string
  /** 保存状态（未保存/保存中/已保存/失败） */
  saveState?: NoteSaveState
  lastSavedAt?: Date | null
  wordCount?: number
  /** 返回按钮目标，不传则不显示 */
  backHref?: string
  backLabel?: string
}

/** 标题输入框按回车时把焦点移到正文编辑器 */
function focusEditorBody(from: HTMLElement) {
  const root = from.closest('[data-note-editor-root]') ?? document
  root.querySelector<HTMLElement>('.ProseMirror')?.focus()
}

export const NoteEditorToolbar = memo<NoteEditorToolbarProps>(
  ({
    title,
    isPrivate,
    isSaving,
    onTitleChange,
    onSave,
    onTogglePrivacy,
    className,
    saveState = 'idle',
    lastSavedAt,
    wordCount,
    backHref,
    backLabel = '返回',
  }) => {
    const canAct = Boolean(title.trim()) && !isSaving

    return (
      <div
        className={cn(
          'border-border/60 bg-card/90 sticky top-0 z-10 mb-3 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center rounded-2xl border p-2 shadow-none backdrop-blur-xl sm:mb-4 sm:p-3',
          className
        )}
      >
        <div className="flex min-w-0 items-center gap-1 sm:flex-1">
          {backHref && (
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="text-muted-foreground size-11 shrink-0 rounded-xl"
            >
              <Link href={backHref} aria-label={backLabel} title={backLabel}>
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          )}
          <Input
            value={title}
            onChange={e => onTitleChange(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault()
                focusEditorBody(e.currentTarget)
              }
            }}
            placeholder="笔记标题"
            aria-label="笔记标题"
            enterKeyHint="next"
            className="h-11 min-w-0 flex-1 border-0 bg-transparent px-2 text-lg font-medium shadow-none focus-visible:ring-0"
          />
        </div>
        <div className="flex min-w-0 items-center justify-between gap-2 pl-2 sm:shrink-0 sm:gap-3 sm:pl-0">
          <NoteSaveStatus state={saveState} lastSavedAt={lastSavedAt} wordCount={wordCount} />
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              onClick={onTogglePrivacy}
              variant="ghost"
              disabled={!canAct}
              className="text-muted-foreground hover:text-foreground h-10 gap-1.5 rounded-xl px-2.5"
              title={`${isPrivate ? '切换为公开' : '切换为私密'} (Ctrl+Shift+P)`}
              aria-label={isPrivate ? '切换为公开' : '切换为私密'}
            >
              {isPrivate ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              <span>{isPrivate ? '私密' : '公开'}</span>
            </Button>
            <Button
              onClick={onSave}
              disabled={!canAct}
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-10 gap-1.5 rounded-xl px-3"
              title="保存 (Ctrl+S)"
              aria-label="保存笔记"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{isSaving ? '保存中' : '保存'}</span>
            </Button>
          </div>
        </div>
      </div>
    )
  }
)

NoteEditorToolbar.displayName = 'NoteEditorToolbar'
