'use client'

import { Plus } from 'lucide-react'
import { cn } from '@/lib/helpers'
import { countOpenTasks, type TodoListWithTasks } from '../utils/todoHelpers'

interface TodoListSwitcherProps {
  lists: TodoListWithTasks[]
  activeListId: number
  onSelect: (listId: number) => void
  onCreate: () => void
  /** 撤销窗口内待删除的任务，不计入数量 */
  hiddenTaskIds?: ReadonlySet<number>
}

/** 横向滚动的列表切换条，末尾是「新建列表」 */
export function TodoListSwitcher({
  lists,
  activeListId,
  onSelect,
  onCreate,
  hiddenTaskIds,
}: TodoListSwitcherProps) {
  return (
    <nav aria-label="待办列表" className="-mx-4 mb-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <div className="flex w-max items-center gap-2">
        {lists.map(item => {
          const active = item.id === activeListId
          const openCount = countOpenTasks(item, hiddenTaskIds)
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? 'true' : undefined}
              className={cn(
                'focus-visible:ring-primary inline-flex h-9 max-w-48 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors outline-none focus-visible:ring-2',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background/60 text-muted-foreground hover:text-foreground'
              )}
            >
              <span className="truncate">{item.name}</span>
              {openCount > 0 ? (
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    active ? 'text-primary-foreground/80' : 'text-muted-foreground'
                  )}
                >
                  {openCount}
                </span>
              ) : null}
            </button>
          )
        })}
        <button
          type="button"
          onClick={onCreate}
          className="border-border text-muted-foreground hover:text-foreground focus-visible:ring-primary inline-flex h-9 items-center gap-1 rounded-full border border-dashed px-3 text-sm outline-none focus-visible:ring-2"
        >
          <Plus className="size-4" />
          <span>新建列表</span>
        </button>
      </div>
    </nav>
  )
}
