'use client'

import { forwardRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface TodoAddFormProps {
  onAdd: (title: string) => void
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
    const nextTitle = title.trim()
    if (!nextTitle || disabled) return
    onAdd(nextTitle)
    setTitle('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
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
    </form>
  )
})
