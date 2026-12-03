'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface TodoListNameDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  initialName?: string
  submitText: string
  onSubmit: (name: string) => Promise<void>
}

/** 新建 / 重命名列表共用的对话框 */
export function TodoListNameDialog({
  open,
  onOpenChange,
  title,
  description,
  initialName = '',
  submitText,
  onSubmit,
}: TodoListNameDialogProps) {
  const [name, setName] = useState(initialName)
  const [submitting, setSubmitting] = useState(false)
  const [prevOpen, setPrevOpen] = useState(open)

  // 每次打开时重置为初始名称
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) setName(initialName)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const nextName = name.trim()
    if (!nextName || submitting) return

    setSubmitting(true)
    try {
      await onSubmit(nextName)
      onOpenChange(false)
    } catch {
      // 错误已由 API 层提示，保持对话框打开以便重试
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          <input
            type="text"
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder="列表名称"
            aria-label="列表名称"
            maxLength={255}
            autoFocus
            className="border-border bg-background focus-visible:ring-primary h-11 w-full rounded-lg border px-3 text-base focus-visible:ring-2 focus-visible:outline-none md:h-10 md:text-sm"
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit" disabled={!name.trim()} loading={submitting}>
              {submitText}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
