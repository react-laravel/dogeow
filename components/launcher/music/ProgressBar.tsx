import React, { memo } from 'react'
import type { MusicPlayerProps } from '../types'

// 进度条组件
export const ProgressBar = memo(
  ({
    currentTime,
    duration,
    handleProgressChange,
    formatTime,
  }: Pick<MusicPlayerProps, 'currentTime' | 'duration' | 'handleProgressChange'> &
    Partial<Pick<MusicPlayerProps, 'formatTime'>>) => {
    const progressPercentage = ((currentTime / (duration || 1)) * 100).toFixed(2)
    return (
      <>
        <div className="bg-primary/30 absolute bottom-0 left-1/2 h-[2px] w-screen -translate-x-1/2">
          <div
            className="bg-primary h-full transition-all duration-100"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        {/* 可见进度条只有 2px，交互区域向上扩展到 10px，手机上也能拖动 */}
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.1}
          value={currentTime}
          onChange={handleProgressChange}
          aria-label="播放进度"
          aria-valuetext={
            formatTime ? `${formatTime(currentTime)} / ${formatTime(duration)}` : undefined
          }
          className="absolute bottom-0 left-1/2 z-20 h-2.5 w-screen -translate-x-1/2 cursor-pointer opacity-0"
        />
      </>
    )
  }
)

ProgressBar.displayName = 'ProgressBar'
