import { MapPin } from 'lucide-react'
import type { Item } from '@/app/thing/types'

// 位置摘要：在基本信息页直接回答“东西放在哪”
export const LocationSummary = ({ item }: { item: Item }) => {
  const parts = [item.spot?.room?.area?.name, item.spot?.room?.name, item.spot?.name].filter(
    (part): part is string => Boolean(part)
  )

  return (
    <div
      className="bg-muted/30 flex items-center gap-2 rounded-lg p-3"
      data-testid="item-location-summary"
    >
      <MapPin className="text-muted-foreground h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="text-muted-foreground shrink-0 text-xs">存放位置</span>
      <span
        className={`min-w-0 truncate text-sm ${parts.length ? 'font-medium' : 'text-muted-foreground'}`}
      >
        {parts.length ? parts.join(' › ') : '未指定'}
      </span>
    </div>
  )
}
