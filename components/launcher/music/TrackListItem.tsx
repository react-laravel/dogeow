'use client'

import React from 'react'
import { Play, Pause } from 'lucide-react'
import { cn } from '@/lib/helpers'
import type { MusicTrack } from '@/stores/musicStore'

interface TrackListItemProps {
  track: MusicTrack
  /** 列表中显示的名字，默认用完整文件名 */
  label?: string
  isCurrentTrack: boolean
  isPlaying: boolean
  duration: number
  currentTime: number
  showRemainingTime: boolean
  setShowRemainingTime: React.Dispatch<React.SetStateAction<boolean>>
  formatTime: (time: number) => string
  onTrackPlay?: (trackPath: string) => void
}

export function TrackListItem({
  track,
  label = track.name,
  isCurrentTrack,
  isPlaying,
  duration,
  currentTime,
  showRemainingTime,
  setShowRemainingTime,
  formatTime,
  onTrackPlay,
}: TrackListItemProps) {
  const resolvedTrackDuration = isCurrentTrack && duration > 0 ? duration : track.duration
  const actionLabel = isCurrentTrack && isPlaying ? '暂停' : '播放'
  const handleTrackAction = () => onTrackPlay?.(track.path)
  const timeLabel =
    isCurrentTrack && showRemainingTime
      ? `-${formatTime(Math.max(0, resolvedTrackDuration - currentTime))}`
      : formatTime(resolvedTrackDuration)

  return (
    <div
      className={cn(
        'flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-left transition-colors',
        isCurrentTrack
          ? 'bg-white/14 text-white'
          : 'text-white/75 hover:bg-white/8 hover:text-white'
      )}
    >
      <button
        type="button"
        onClick={handleTrackAction}
        title={actionLabel}
        aria-label={`${actionLabel} ${track.name}`}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-transparent text-white/80 transition-colors hover:bg-transparent hover:text-white"
      >
        {isCurrentTrack && isPlaying ? (
          <Pause className="h-4 w-4 text-white" />
        ) : (
          <Play className="h-4 w-4 text-white" />
        )}
      </button>
      <button
        type="button"
        onClick={handleTrackAction}
        className="min-w-0 flex-1 text-left"
        aria-label={`${actionLabel} ${track.name}`}
      >
        <div className="truncate text-[13px] font-medium">{label}</div>
      </button>
      {resolvedTrackDuration > 0 &&
        (isCurrentTrack ? (
          <button
            type="button"
            onClick={() => setShowRemainingTime(prev => !prev)}
            className="shrink-0 text-xs font-medium text-white/45 tabular-nums transition-colors hover:text-white/80"
            aria-label={showRemainingTime ? '显示总时长' : '显示剩余时间'}
            title={showRemainingTime ? '显示总时长' : '显示剩余时间'}
          >
            {timeLabel}
          </button>
        ) : (
          <span className="shrink-0 text-xs font-medium text-white/45 tabular-nums">
            {timeLabel}
          </span>
        ))}
    </div>
  )
}
