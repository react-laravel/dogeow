'use client'

import { useEffect, useRef, useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Check, GripVertical, Pencil, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/helpers'
import type { NavCategory } from '@/app/nav/types'

interface SortableCategoryRowProps {
  category: NavCategory
  busy: boolean
  onRename: (category: NavCategory, name: string) => Promise<boolean>
  onToggleVisible: (category: NavCategory, visible: boolean) => void
  onDelete: (category: NavCategory) => void
}

export function SortableCategoryRow({
  category,
  busy,
  onRename,
  onToggleVisible,
  onDelete,
}: SortableCategoryRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id })
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const inputRef = useRef<HTMLInputElement>(null)
  const count = category.items_count ?? category.items?.length ?? 0

  useEffect(() => {
    if (editing) inputRef.current?.select()
  }, [editing])

  const startEdit = () => {
    setName(category.name)
    setEditing(true)
  }

  const save = async () => {
    const trimmed = name.trim()
    if (!trimmed || trimmed === category.name) {
      setEditing(false)
      return
    }
    if (await onRename(category, trimmed)) setEditing(false)
  }

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'bg-card flex min-h-14 items-center gap-1.5 border-b px-1.5 py-1.5 last:border-b-0 sm:gap-2 sm:px-2',
        isDragging && 'relative z-10 rounded-lg shadow-lg',
        !category.is_visible && !editing && 'text-muted-foreground'
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="text-muted-foreground hover:text-foreground flex h-10 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md active:cursor-grabbing"
        aria-label={`拖动排序：${category.name}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {editing ? (
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <Input
            ref={inputRef}
            value={name}
            maxLength={50}
            onChange={e => setName(e.target.value)}
            className="h-9"
            aria-label="分类名称"
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void save()
              } else if (e.key === 'Escape') {
                setEditing(false)
              }
            }}
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => void save()}
            disabled={busy}
            aria-label="保存"
          >
            <Check className="h-4 w-4 text-green-500" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setEditing(false)}
            disabled={busy}
            aria-label="取消"
          >
            <X className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="min-w-0 flex-1 py-1 text-left"
            onClick={startEdit}
            title="点击重命名"
          >
            <span className="block truncate font-medium">{category.name}</span>
            <span className="text-muted-foreground block text-xs">
              {count} 个站点{category.is_visible ? '' : ' · 已隐藏'}
            </span>
          </button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            onClick={startEdit}
            aria-label={`重命名 ${category.name}`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Switch
            checked={category.is_visible}
            onCheckedChange={checked => onToggleVisible(category, checked)}
            disabled={busy}
            aria-label={`${category.is_visible ? '隐藏' : '显示'} ${category.name}`}
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            onClick={() => onDelete(category)}
            disabled={busy || count > 0}
            title={count > 0 ? '请先移动或删除该分类下的站点' : '删除分类'}
            aria-label={`删除 ${category.name}`}
          >
            <Trash2 className={cn('h-4 w-4', count > 0 ? 'opacity-40' : 'text-destructive')} />
          </Button>
        </>
      )}
    </li>
  )
}
