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
      <Card className="flex flex-row items-center gap-2 p-0">
        <Skeleton className="size-16 shrink-0 rounded-lg border" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 self-stretch px-2 py-1">
          <div className="flex h-5 items-center justify-between gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="flex h-4 items-center">
            <Skeleton className="h-3 w-32" />
          </div>
          <div className="mt-auto flex h-4 items-center gap-2">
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
      className="group hover:bg-accent/30 border-border/50 hover:border-border flex cursor-pointer flex-row items-center gap-2 p-0 transition-all duration-200 hover:shadow-md"
      onClick={onView}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onView()
        }
      }}
    >
      <div className="size-16 shrink-0 overflow-hidden rounded-lg border bg-transparent transition-shadow group-hover:shadow-sm">
        <ItemCardImage
          initialPrimaryImage={item.primary_image}
          images={item.images}
          itemName={item.name}
          status={item.status}
          size={64}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5 self-stretch px-2 py-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="group-hover:text-foreground min-w-0 flex-1 truncate text-sm leading-5 font-medium transition-colors sm:text-base sm:leading-5">
            {item.name}
            {item.quantity > 1 ? (
              <span className="text-muted-foreground ml-1 text-xs font-normal">
                ×{item.quantity}
              </span>
            ) : null}
          </h3>
          <span className="text-muted-foreground bg-muted/50 max-w-[45%] shrink-0 truncate rounded-full px-2 py-0.5 text-xs leading-4">
            {item.category?.name || '未分类'}
          </span>
        </div>

        {item.description && (
          <p className="text-muted-foreground truncate text-xs leading-4">{item.description}</p>
        )}

        {(Boolean(item.tags?.length) || item.spot) && (
          <div className="mt-auto flex min-w-0 items-center gap-2">
            {item.tags && item.tags.length > 0 && (
              <div className="min-w-0 shrink overflow-hidden">
                <TagList tags={item.tags} />
              </div>
            )}
            <LocationDisplay spot={item.spot} />
          </div>
        )}
      </div>
    </Card>
  )
}

export default memo(ItemCard)
