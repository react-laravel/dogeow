'use client'

import type { NavItem } from '@/app/nav/types'
import { useNavStore } from '@/app/nav/stores/navStore'
import { NavFavicon } from './NavFavicon'

interface FrequentNavItemsProps {
  items: NavItem[]
}

/**
 * “最常访问”快捷入口：按点击次数展示常用站点，一键打开
 */
export function FrequentNavItems({ items }: FrequentNavItemsProps) {
  const recordClick = useNavStore(state => state.recordClick)
  if (items.length === 0) return null

  return (
    <section aria-labelledby="nav-frequent-title" className="mb-3">
      <h2 id="nav-frequent-title" className="text-muted-foreground mb-1.5 text-xs font-medium">
        最常访问
      </h2>
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {items.map(item => (
          <li key={item.id} className="shrink-0">
            <a
              href={item.url}
              target={item.is_new_window ? '_blank' : '_self'}
              rel="noopener noreferrer"
              onClick={() => void recordClick(item.id)}
              className="bg-card hover:bg-accent/40 focus-visible:ring-ring/50 flex h-10 max-w-44 items-center gap-2 rounded-full border py-1 pr-3 pl-1.5 text-sm transition-colors outline-none focus-visible:ring-2"
              title={item.url}
            >
              <span className="bg-muted flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full">
                <NavFavicon
                  src={item.icon}
                  url={item.url}
                  name={item.name}
                  size={18}
                  className="h-[18px] w-[18px]"
                />
              </span>
              <span className="truncate">{item.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
