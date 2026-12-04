'use client'

import { memo, useId, useMemo, useState } from 'react'
import useSWR from 'swr'
import { FolderTree, Hash, X } from 'lucide-react'
import { get } from '@/lib/api'
import { cn } from '@/lib/helpers'
import type { NoteCategorySummary, NoteTagSummary } from '../types/note'

export const MAX_NOTE_TAGS = 50
const MAX_TAG_LENGTH = 255
const MAX_SUGGESTIONS = 6

/** 规范化并去重（不区分大小写）标签名称 */
export function addNoteTag(tags: string[], raw: string): string[] {
  const name = raw.trim().replace(/^#/, '').slice(0, MAX_TAG_LENGTH).trim()
  if (!name || tags.length >= MAX_NOTE_TAGS) return tags
  const exists = tags.some(tag => tag.toLocaleLowerCase() === name.toLocaleLowerCase())
  return exists ? tags : [...tags, name]
}

interface NoteMetaFieldsProps {
  categoryId: number | null
  tags: string[]
  onCategoryChange: (categoryId: number | null) => void
  onTagsChange: (tags: string[]) => void
  className?: string
}

/** 笔记分类与标签编辑（编辑器标题下方） */
export const NoteMetaFields = memo<NoteMetaFieldsProps>(
  ({ categoryId, tags, onCategoryChange, onTagsChange, className }) => {
    const { data: categories } = useSWR<NoteCategorySummary[]>('/notes/categories', get)
    const { data: allTags } = useSWR<NoteTagSummary[]>('/notes/tags', get)
    const [draft, setDraft] = useState('')
    const [focused, setFocused] = useState(false)
    const listId = useId()

    const suggestions = useMemo(() => {
      const keyword = draft.trim().replace(/^#/, '').toLocaleLowerCase()
      const selected = new Set(tags.map(tag => tag.toLocaleLowerCase()))
      return (Array.isArray(allTags) ? allTags : [])
        .filter(tag => !selected.has(tag.name.toLocaleLowerCase()))
        .filter(tag => !keyword || tag.name.toLocaleLowerCase().includes(keyword))
        .slice(0, MAX_SUGGESTIONS)
    }, [allTags, draft, tags])

    const commit = (raw: string) => {
      const next = addNoteTag(tags, raw)
      if (next !== tags) onTagsChange(next)
      setDraft('')
    }

    const removeTag = (name: string) => onTagsChange(tags.filter(tag => tag !== name))

    // 已选分类可能已被删除，仍然保留选项以免静默丢失
    const categoryOptions = Array.isArray(categories) ? categories : []
    const hasSelectedOption =
      categoryId === null || categoryOptions.some(category => category.id === categoryId)

    const showSuggestions = focused && suggestions.length > 0

    return (
      <div className={cn('mb-3 flex min-w-0 flex-wrap items-center gap-2 px-1', className)}>
        <label className="border-border/70 bg-card/80 text-muted-foreground focus-within:border-primary/50 relative flex h-9 shrink-0 items-center gap-1.5 rounded-full border pr-1 pl-3 text-xs">
          <FolderTree aria-hidden className="size-3.5 shrink-0" />
          <span className="sr-only">分类</span>
          <select
            aria-label="分类"
            value={categoryId ?? ''}
            onChange={event =>
              onCategoryChange(event.target.value ? Number(event.target.value) : null)
            }
            className="text-foreground h-full max-w-36 cursor-pointer truncate bg-transparent pr-1 text-xs outline-none"
          >
            <option value="">未分类</option>
            {categoryOptions.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
            {!hasSelectedOption && categoryId !== null && (
              <option value={categoryId}>（已删除的分类）</option>
            )}
          </select>
        </label>

        <ul className="contents" aria-label="已添加的标签">
          {tags.map(tag => (
            <li
              key={tag}
              className="bg-muted text-foreground inline-flex h-9 max-w-full min-w-0 items-center gap-1 rounded-full pr-1 pl-3 text-xs"
            >
              <Hash aria-hidden className="text-muted-foreground size-3 shrink-0" />
              <span className="truncate">{tag}</span>
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`移除标签 ${tag}`}
                className="text-muted-foreground hover:text-foreground hover:bg-background flex size-7 shrink-0 items-center justify-center rounded-full"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>

        {tags.length < MAX_NOTE_TAGS && (
          <div className="relative min-w-28 flex-1">
            <input
              type="text"
              value={draft}
              onChange={event => setDraft(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false)
                if (draft.trim()) commit(draft)
              }}
              onKeyDown={event => {
                if (event.nativeEvent.isComposing) return
                if (event.key === 'Enter' || event.key === ',' || event.key === '，') {
                  event.preventDefault()
                  commit(draft)
                } else if (event.key === 'Backspace' && !draft && tags.length) {
                  removeTag(tags[tags.length - 1])
                } else if (event.key === 'Escape') {
                  setDraft('')
                  event.currentTarget.blur()
                }
              }}
              placeholder={tags.length ? '添加标签' : '添加标签，回车确认'}
              aria-label="添加标签"
              aria-autocomplete="list"
              aria-expanded={showSuggestions}
              aria-controls={showSuggestions ? listId : undefined}
              role="combobox"
              enterKeyHint="done"
              className="placeholder:text-muted-foreground h-9 w-full rounded-full bg-transparent px-2 text-xs outline-none"
            />
            {showSuggestions && (
              <ul
                id={listId}
                role="listbox"
                aria-label="已有标签"
                className="border-border bg-popover absolute top-full left-0 z-30 mt-1 w-56 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border p-1 shadow-lg"
              >
                {suggestions.map(tag => (
                  <li
                    key={tag.id}
                    role="option"
                    aria-selected={false}
                    // 用 mousedown 抢在 input blur 之前选中
                    onMouseDown={event => {
                      event.preventDefault()
                      commit(tag.name)
                    }}
                    className="hover:bg-accent flex h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm"
                  >
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: tag.color || 'var(--primary)' }}
                    />
                    <span className="truncate">{tag.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    )
  }
)

NoteMetaFields.displayName = 'NoteMetaFields'

export default NoteMetaFields
