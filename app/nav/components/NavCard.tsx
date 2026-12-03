'use client'

import { Card, CardContent } from '@/components/ui/card'
import { NavItem } from '@/app/nav/types'
import { useNavStore } from '@/app/nav/stores/navStore'
import { EyeOff } from 'lucide-react'
import { cn } from '@/lib/helpers'
import NavCardActions from './NavCardActions'
import { NavFavicon } from './NavFavicon'
import { highlightText } from '../utils/highlight'

interface NavCardProps {
  item: NavItem
  highlight?: string
  /** 是否显示编辑/删除操作（仅管理员且非示例数据） */
  canManage?: boolean
}

/**
 * 去掉协议与末尾斜杠，作为无描述时的副标题
 */
function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

export function NavCard({ item, highlight, canManage = false }: NavCardProps) {
  const { recordClick, deleteItem } = useNavStore()

  // 不阻止默认跳转：保持在用户手势内打开新窗口，避免被弹窗拦截；点击统计异步上报
  const handleClick = () => {
    void recordClick(item.id)
  }

  return (
    <Card
      className={cn(
        'group border-border/60 hover:border-border hover:bg-accent/20 focus-within:ring-ring/50 relative overflow-hidden py-0 transition-colors focus-within:ring-2',
        !item.is_visible && 'opacity-60'
      )}
    >
      <CardContent className="flex min-h-14 items-center gap-2.5 p-2.5">
        <div className="bg-muted flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border">
          <NavFavicon src={item.icon} url={item.url} name={item.name} className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <a
            href={item.url}
            target={item.is_new_window ? '_blank' : '_self'}
            rel="noopener noreferrer"
            onClick={handleClick}
            className="block min-w-0 outline-none after:absolute after:inset-0 after:content-['']"
          >
            <h3 className="flex items-center gap-1 truncate text-sm leading-tight font-medium">
              <span className="truncate">{highlightText(item.name, highlight)}</span>
              {!item.is_visible ? (
                <EyeOff className="text-muted-foreground h-3 w-3 shrink-0" aria-label="已隐藏" />
              ) : null}
            </h3>
            {item.description ? (
              <p className="text-muted-foreground mt-0.5 truncate text-xs">
                {highlightText(item.description, highlight)}
              </p>
            ) : (
              <p className="text-muted-foreground/70 mt-0.5 truncate text-xs">
                {highlightText(displayUrl(item.url), highlight)}
              </p>
            )}
          </a>
        </div>
        {canManage ? (
          <div className="relative z-10 shrink-0 opacity-100 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 sm:opacity-0">
            <NavCardActions item={item} deleteItem={deleteItem} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
