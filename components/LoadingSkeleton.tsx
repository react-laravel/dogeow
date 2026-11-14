import { memo } from 'react'

interface LoadingSkeletonProps {
  className?: string
  height?: string
}

export const LoadingSkeleton = memo(({ className = '', height = '8rem' }: LoadingSkeletonProps) => {
  return (
    <div
      className={`bg-muted animate-pulse overflow-hidden rounded-3xl ${className} `}
      style={{ height }}
    >
      <div className="animate-shimmer h-full w-full via-card/60 bg-gradient-to-r from-transparent to-transparent"></div>
    </div>
  )
})

LoadingSkeleton.displayName = 'LoadingSkeleton'
