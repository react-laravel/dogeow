'use client'

import { memo } from 'react'
import { cn } from '@/lib/helpers'
import type { Tool } from '../tools'

interface ToolSwitcherProps {
  tools: Tool[]
  activeId: string
  onSelect: (id: string) => void
}

/**
 * 常驻的工具切换条：手机端横向滚动，桌面端自动换行。
 * 每个按钮至少 40px 高，便于触控。
 */
export const ToolSwitcher = memo<ToolSwitcherProps>(({ tools, activeId, onSelect }) => {
  return (
    <nav aria-label="工具列表" className="-mx-[var(--page-gutter)] sm:mx-0">
      <ul className="scrollbar-none flex snap-x scroll-px-[var(--page-gutter)] gap-2 overflow-x-auto px-[var(--page-gutter)] sm:flex-wrap sm:overflow-visible sm:px-0">
        {tools.map(tool => {
          const Icon = tool.icon
          const active = tool.id === activeId
          return (
            <li key={tool.id} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => onSelect(tool.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm whitespace-nowrap transition-colors',
                  'focus-visible:ring-ring outline-none focus-visible:ring-2',
                  active
                    ? 'border-primary/50 bg-primary/10 text-foreground font-medium'
                    : 'border-border/60 text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                )}
              >
                {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                {tool.title}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
})

ToolSwitcher.displayName = 'ToolSwitcher'
