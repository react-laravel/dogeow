'use client'

import { memo } from 'react'
import { Card } from '@/components/ui/card'
import { Item } from '@/app/thing/types'
import { TagList } from './TagList'
import { LocationDisplay } from './LocationDisplay'
import ItemCardImage from './ItemCardImage'
import { Skeleton } from '@/components/ui/skeleton'

interface ItemCardProps {
  item: Item
  onEdit: () => void
  onView: () => void
  isLoading?: boolean
}

function ItemCard({ item, onView, isLoading = false }: ItemCardProps) {
  if (isLoading) {
    return (
      <Card className="flex flex-row items-start gap-2 p-0">
        <Skeleton className="h-16 w-16 flex-shrink-0 rounded-lg border" />
        <div className="flex min-w-0 flex-grow flex-col space-y-2 p-2">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-3 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="ml-auto h-3 w-20" />
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={`查看物品 ${item.name}`}
      className="group hover:bg-accent/30 border-border/50 hover:border-border flex cursor-pointer flex-row items-start gap-2 p-0 transition-all duration-200 hover:shadow-md"
      onClick={onView}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onView()
        }
      }}
    >
      {/* 缩略图，优化尺寸和圆角 */}
      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border bg-transparent transition-shadow group-hover:shadow-sm">
        <ItemCardImage
          initialPrimaryImage={item.primary_image}
          images={item.images}
          itemName={item.name}
          status={item.status}
          size={64}
        />
      </div>

      {/* 右侧信息区，优化布局和响应式 */}
      <div className="flex h-full min-w-0 flex-grow flex-col justify-between space-y-1 p-2">
        {/* 标题和分类行 */}
        <div className="flex items-center justify-between gap-2">
          {/* 名称占满剩余宽度再截断，手机上不再被固定 120px 截短 */}
          <h3 className="group-hover:text-foreground min-w-0 flex-1 truncate text-sm font-medium transition-colors sm:text-base">
            {item.name}
            {item.quantity > 1 ? (
              <span className="text-muted-foreground ml-1 text-xs font-normal">
                ×{item.quantity}
              </span>
            ) : null}
          </h3>
          <span className="text-muted-foreground bg-muted/50 flex-shrink-0 rounded-full px-2 py-0.5 text-xs">
            {item.category?.name || '未分类'}
          </span>
        </div>

        {/* 描述行 */}
        {item.description && (
          <p className="text-muted-foreground max-w-full truncate text-xs leading-relaxed">
            {item.description}
          </p>
        )}

        {/* 标签和位置行 */}
        <div className="flex min-w-0 items-center gap-2 pt-0.5">
          {item.tags && item.tags.length > 0 && (
            <div className="min-w-0 shrink overflow-hidden">
              <TagList tags={item.tags} />
            </div>
          )}
          <span className="text-muted-foreground ml-auto min-w-0 shrink truncate text-xs">
            <LocationDisplay spot={item.spot} />
          </span>
        </div>
      </div>
    </Card>
  )
}

export default memo(ItemCard)
