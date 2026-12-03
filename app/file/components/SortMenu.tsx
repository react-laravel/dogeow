'use client'

import { ArrowDownWideNarrow, ArrowUpNarrowWide, Check } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import useFileStore from '../store/useFileStore'
import type { SortDirection, SortField } from '../types'

export const SORT_FIELD_LABELS: Record<SortField, string> = {
  name: '名称',
  size: '大小',
  created_at: '创建时间',
  updated_at: '修改时间',
}

/** 排序菜单：网格和树形视图没有表头，排序统一从这里设置。 */
export default function SortMenu() {
  const sortField = useFileStore(state => state.sortField)
  const sortDirection = useFileStore(state => state.sortDirection)

  const setSort = useFileStore(state => state.setSort)

  const DirectionIcon = sortDirection === 'asc' ? ArrowUpNarrowWide : ArrowDownWideNarrow

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9"
          aria-label={`排序：${SORT_FIELD_LABELS[sortField]}，${sortDirection === 'asc' ? '升序' : '降序'}`}
        >
          <DirectionIcon className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">{SORT_FIELD_LABELS[sortField]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuLabel>排序方式</DropdownMenuLabel>
        {(Object.keys(SORT_FIELD_LABELS) as SortField[]).map(field => (
          <DropdownMenuItem key={field} onSelect={() => setSort(field, sortDirection)}>
            <Check className={`mr-2 h-4 w-4 ${field === sortField ? '' : 'invisible'}`} />
            {SORT_FIELD_LABELS[field]}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        {(['asc', 'desc'] as SortDirection[]).map(direction => (
          <DropdownMenuItem key={direction} onSelect={() => setSort(sortField, direction)}>
            <Check className={`mr-2 h-4 w-4 ${direction === sortDirection ? '' : 'invisible'}`} />
            {direction === 'asc' ? '升序' : '降序'}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
