'use client'

import { memo, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Plus, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface ThingSearchBarProps {
  /** 当前生效的搜索词（来自 URL / 父组件） */
  value: string
  onSearch: (term: string) => void
  /** 输入停止多久后自动搜索 */
  debounceMs?: number
}

/**
 * 物品列表顶部的搜索框 + 添加按钮。
 * 输入时防抖自动搜索，回车立即搜索，清除按钮一键复位。
 */
function ThingSearchBar({ value, onSearch, debounceMs = 350 }: ThingSearchBarProps) {
  const [draft, setDraft] = useState(value)
  const [syncedValue, setSyncedValue] = useState(value)
  const onSearchRef = useRef(onSearch)
  const lastSubmittedRef = useRef(value)

  useEffect(() => {
    onSearchRef.current = onSearch
  }, [onSearch])

  // 外部搜索词变化（URL 回退、清除筛选）时在渲染期同步输入框
  if (value !== syncedValue) {
    setSyncedValue(value)
    setDraft(value)
  }

  useEffect(() => {
    const term = draft.trim()
    // 草稿与当前生效的搜索词一致时无需触发
    if (term === value.trim() || term === lastSubmittedRef.current.trim()) return

    const timer = window.setTimeout(() => {
      lastSubmittedRef.current = term
      onSearchRef.current(term)
    }, debounceMs)

    return () => window.clearTimeout(timer)
  }, [draft, value, debounceMs])

  const submitNow = (term: string) => {
    lastSubmittedRef.current = term
    onSearchRef.current(term)
  }

  return (
    <div className="flex items-center gap-2">
      <form
        role="search"
        className="relative min-w-0 flex-1"
        onSubmit={event => {
          event.preventDefault()
          submitNow(draft.trim())
        }}
      >
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          type="search"
          inputMode="search"
          enterKeyHint="search"
          value={draft}
          onChange={event => setDraft(event.target.value)}
          placeholder="搜索物品名称"
          aria-label="搜索物品"
          className="h-10 [appearance:textfield] pr-10 pl-9 max-md:text-base [&::-webkit-search-cancel-button]:hidden"
        />
        {draft ? (
          <button
            type="button"
            aria-label="清除搜索"
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md"
            onClick={() => {
              setDraft('')
              submitNow('')
            }}
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </form>
      <Button asChild className="h-10 shrink-0 gap-1.5 px-3">
        <Link href="/thing/add" aria-label="添加物品">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">添加物品</span>
        </Link>
      </Button>
    </div>
  )
}

export default memo(ThingSearchBar)
