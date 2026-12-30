import * as React from 'react'
import { Spot } from '@/app/thing/types'
import { MapPin } from 'lucide-react'

interface LocationDisplayProps {
  spot?: Spot | null
}

export const LocationDisplay = React.memo(function LocationDisplay({ spot }: LocationDisplayProps) {
  if (!spot) {
    return null
  }

  // 构建三层位置路径：区域 > 房间 > 位置
  const pathParts: string[] = []

  if (spot.room?.area?.name) {
    pathParts.push(spot.room.area.name)
  }

  if (spot.room?.name) {
    pathParts.push(spot.room.name)
  }

  if (spot.name) {
    pathParts.push(spot.name)
  }

  if (pathParts.length === 0) {
    return null
  }

  const fullLocationPath = pathParts.join(' > ')

  return (
    <div className="text-muted-foreground ml-auto flex min-w-0 items-center gap-1 text-xs leading-4">
      <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate" title={fullLocationPath}>
        {fullLocationPath}
      </span>
    </div>
  )
})
