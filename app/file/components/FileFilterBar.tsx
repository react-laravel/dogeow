'use client'

import { cn } from '@/lib/helpers'
import useFileStore, { type SearchScope } from '../store/useFileStore'
import type { FileType } from '../types'

export const TYPE_FILTERS: { value: FileType | null; label: string }[] = [
  { value: null, label: '全部' },
  { value: 'folder', label: '文件夹' },
  { value: 'image', label: '图片' },
  { value: 'document', label: '文档' },
  { value: 'pdf', label: 'PDF' },
  { value: 'spreadsheet', label: '表格' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
  { value: 'archive', label: '压缩包' },
]

const SCOPES: { value: SearchScope; label: string }[] = [
  { value: 'all', label: '所有文件夹' },
  { value: 'current', label: '当前文件夹' },
]

const chipClass = (active: boolean) =>
  cn(
    'h-8 shrink-0 rounded-full border px-3 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
    active
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-border bg-card/60 text-muted-foreground hover:text-foreground'
  )

/** 类型筛选 + 搜索范围切换。 */
export default function FileFilterBar() {
  const searchQuery = useFileStore(state => state.searchQuery)
  const searchScope = useFileStore(state => state.searchScope)
  const typeFilter = useFileStore(state => state.typeFilter)
  const setSearchScope = useFileStore(state => state.setSearchScope)
  const setTypeFilter = useFileStore(state => state.setTypeFilter)
  const isSearching = searchQuery.trim().length > 0

  return (
    <div className="mt-3 space-y-2">
      {isSearching && (
        <div role="radiogroup" aria-label="搜索范围" className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground shrink-0 text-xs">搜索范围</span>
          {SCOPES.map(scope => (
            <button
              key={scope.value}
              type="button"
              role="radio"
              aria-checked={searchScope === scope.value}
              className={chipClass(searchScope === scope.value)}
              onClick={() => setSearchScope(scope.value)}
            >
              {scope.label}
            </button>
          ))}
        </div>
      )}
      <div
        role="radiogroup"
        aria-label="按类型筛选"
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
      >
        {TYPE_FILTERS.map(filter => {
          const active = typeFilter === filter.value
          return (
            <button
              key={filter.label}
              type="button"
              role="radio"
              aria-checked={active}
              className={chipClass(active)}
              onClick={() => setTypeFilter(filter.value)}
            >
              {filter.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
