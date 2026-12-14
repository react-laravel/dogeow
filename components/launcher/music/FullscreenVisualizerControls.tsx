'use client'

import React from 'react'
import { X, SkipBack, SkipForward, Play, Pause, Volume2, VolumeX } from 'lucide-react'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/helpers'
import {
  FULLSCREEN_VISUALIZER_TYPES,
  type FullscreenPanel,
  type FullscreenVisualizerType,
  type PlayMode,
} from '@/stores/musicStore'
import { RepeatModeButton } from './RepeatModeButton'

const VISUALIZER_LABELS: Record<FullscreenVisualizerType, string> = {
  spectrum: '频谱',
  ring: '环形',
  bars6: '宽柱',
  particles: '星空',
  silk: '雨',
}

export const VISUALIZER_TYPES: { type: FullscreenVisualizerType; label: string }[] =
  FULLSCREEN_VISUALIZER_TYPES.map(type => ({ type, label: VISUALIZER_LABELS[type] }))

/** 按列表顺序循环切换到下一个（或上一个）可视化效果 */
export function getAdjacentVisualizerType(
  current: FullscreenVisualizerType,
  direction: 1 | -1 = 1
): FullscreenVisualizerType {
  const index = FULLSCREEN_VISUALIZER_TYPES.indexOf(current)
  const total = FULLSCREEN_VISUALIZER_TYPES.length
  const nextIndex = (((index === -1 ? 0 : index + direction) % total) + total) % total
  return FULLSCREEN_VISUALIZER_TYPES[nextIndex]
}

interface FullscreenVisualizerControlsProps {
  showControls: boolean
  resolvedPanel: FullscreenPanel
  isLandscape: boolean
  canShowPlaylist: boolean
  vizType: FullscreenVisualizerType
  setVizType: (type: FullscreenVisualizerType) => void
  trackName: string
  /** 当前歌曲的歌手，点击后打开该歌手的歌曲 */
  artistName?: string | null
  onArtistClick?: () => void
  onClose: () => void
  isMuted: boolean
  onToggleMute: () => void
  volume?: number
  onVolumeChange?: (volume: number) => void
  onPrevTrack: () => void
  onTogglePlay: () => void
  isPlaying: boolean
  onNextTrack: () => void
  onSetPlayMode?: (mode: PlayMode) => void
  playMode: PlayMode
  onPlayModeMenuOpenChange: (open: boolean) => void
  currentTime: number
  duration: number
  handleProgressChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  formatTime: (time: number) => string
}

function PlaylistTabs() {
  return (
    <TabsList className="h-8 bg-white/10 text-white/55 backdrop-blur-sm">
      <TabsTrigger
        value="artists"
        className="min-w-20 border-0 px-3 text-xs text-white/60 data-[state=active]:bg-white/20 data-[state=active]:text-white"
      >
        歌手
      </TabsTrigger>
      <TabsTrigger
        value="playlist"
        className="min-w-24 border-0 px-3 text-xs text-white/60 data-[state=active]:bg-white/20 data-[state=active]:text-white"
      >
        歌曲列表
      </TabsTrigger>
      <TabsTrigger
        value="lyrics"
        className="min-w-20 border-0 px-3 text-xs text-white/60 data-[state=active]:bg-white/20 data-[state=active]:text-white"
      >
        歌词
      </TabsTrigger>
    </TabsList>
  )
}

function ArtistLink({
  artistName,
  onArtistClick,
}: {
  artistName?: string | null
  onArtistClick?: () => void
}) {
  if (!artistName || !onArtistClick) return null

  return (
    <button
      type="button"
      onClick={onArtistClick}
      className="max-w-full truncate text-sm text-white/65 underline-offset-4 drop-shadow transition-colors hover:text-white hover:underline"
      title={`查看 ${artistName} 的歌曲`}
    >
      {artistName}
    </button>
  )
}

function VisualizerButtons({
  vizType,
  setVizType,
  isLandscape,
}: {
  vizType: FullscreenVisualizerType
  setVizType: (type: FullscreenVisualizerType) => void
  isLandscape: boolean
}) {
  return (
    <div
      role="radiogroup"
      aria-label="可视化效果"
      className="scrollbar-none -mx-4 flex max-w-[100vw] items-center gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0"
    >
      {VISUALIZER_TYPES.map(({ type, label }) => (
        <button
          key={type}
          onClick={() => setVizType(type)}
          type="button"
          role="radio"
          aria-checked={vizType === type}
          className={cn(
            'shrink-0 rounded-full font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none',
            isLandscape ? 'px-3 py-1.5 text-[11px]' : 'px-3.5 py-1.5 text-xs',
            vizType === type
              ? 'bg-white/25 text-white backdrop-blur-sm'
              : 'bg-white/8 text-white/65 hover:bg-white/16 hover:text-white'
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function VolumeSlider({
  volume,
  isMuted,
  onVolumeChange,
}: {
  volume: number
  isMuted: boolean
  onVolumeChange: (volume: number) => void
}) {
  const displayVolume = isMuted ? 0 : volume
  return (
    <input
      type="range"
      min={0}
      max={1}
      step={0.01}
      value={displayVolume}
      onChange={event => onVolumeChange(parseFloat(event.target.value))}
      aria-label="音量"
      aria-valuetext={`${Math.round(displayVolume * 100)}%`}
      className="hidden h-1.5 w-24 cursor-pointer accent-white sm:block"
    />
  )
}

export function FullscreenVisualizerControls({
  showControls,
  resolvedPanel,
  isLandscape,
  canShowPlaylist,
  vizType,
  setVizType,
  trackName,
  artistName,
  onArtistClick,
  onClose,
  isMuted,
  onToggleMute,
  volume = 1,
  onVolumeChange,
  onPrevTrack,
  onTogglePlay,
  isPlaying,
  onNextTrack,
  onSetPlayMode,
  playMode,
  onPlayModeMenuOpenChange,
  currentTime,
  duration,
  handleProgressChange,
  formatTime,
}: FullscreenVisualizerControlsProps) {
  const isVisible = showControls || resolvedPanel !== 'lyrics'
  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100).toFixed(2) : '0'
  return (
    <div
      data-testid="fullscreen-controls"
      data-visible={isVisible}
      className={cn(
        'pointer-events-none absolute inset-0 z-20 transition-opacity duration-300',
        isVisible ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div
        className={cn(
          'absolute inset-x-0 top-0 flex flex-col gap-2 bg-gradient-to-b from-black/60 to-transparent',
          // 隐藏时不响应点击，避免在看不见的按钮上误触（例如误点暂停）
          isVisible ? 'pointer-events-auto' : 'pointer-events-none',
          isLandscape ? 'px-3 pt-3 pb-4' : 'p-4 pb-12'
        )}
      >
        {isLandscape ? (
          <div className="relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4">
            <div className="flex justify-center">
              <VisualizerButtons vizType={vizType} setVizType={setVizType} isLandscape={true} />
            </div>
            {canShowPlaylist && (
              <div className="flex justify-center">
                <PlaylistTabs />
              </div>
            )}
            <div className="flex items-center justify-center gap-2">
              <div className="min-w-0 max-w-full text-center">
                <h2 className="truncate text-lg font-medium text-white drop-shadow-lg">
                  {trackName}
                </h2>
                <ArtistLink artistName={artistName} onArtistClick={onArtistClick} />
              </div>
            </div>
            <div className="absolute right-0 flex items-center gap-2">
              <button
                onClick={onClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm transition-colors hover:bg-white/20"
                aria-label="关闭全屏"
                title="关闭全屏"
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="relative flex items-center justify-center">
              <div className="min-w-0 px-12 text-center">
                <h2 className="text-lg font-medium text-white drop-shadow-lg">{trackName}</h2>
                <ArtistLink artistName={artistName} onArtistClick={onArtistClick} />
              </div>
              <button
                onClick={onClose}
                className="absolute right-0 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm transition-colors hover:bg-white/20"
                aria-label="关闭全屏"
                title="关闭全屏"
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
            <VisualizerButtons vizType={vizType} setVizType={setVizType} isLandscape={false} />
          </>
        )}
      </div>

      <div
        className={cn(
          'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent',
          isVisible ? 'pointer-events-auto' : 'pointer-events-none',
          isLandscape
            ? 'space-y-2 px-3 pb-[calc(1rem+env(safe-area-inset-bottom))]'
            : 'space-y-6 pb-[calc(3rem+env(safe-area-inset-bottom))]'
        )}
      >
        {canShowPlaylist && !isLandscape && (
          <div className="flex justify-center">
            <PlaylistTabs />
          </div>
        )}

        <div className="mx-auto grid w-full max-w-4xl grid-cols-5 items-center">
          <div className="flex justify-center">
            <button
              onClick={onToggleMute}
              className={cn(
                'flex items-center justify-center text-white/70 transition-colors hover:text-white',
                isLandscape ? 'h-9 w-9' : 'h-10 w-10'
              )}
              aria-label={isMuted ? '取消静音' : '静音'}
              title={isMuted ? '取消静音 (M)' : '静音 (M)'}
            >
              {isMuted ? (
                <VolumeX className={cn(isLandscape ? 'h-[18px] w-[18px]' : 'h-5 w-5')} />
              ) : (
                <Volume2 className={cn(isLandscape ? 'h-[18px] w-[18px]' : 'h-5 w-5')} />
              )}
            </button>
          </div>
          <div className="flex justify-center">
            <button
              onClick={onPrevTrack}
              className={cn(
                'flex items-center justify-center text-white/80 transition-colors hover:text-white',
                isLandscape ? 'h-10 w-10' : 'h-12 w-12'
              )}
              aria-label="上一首"
              title="上一首 (P)"
            >
              <SkipBack className={cn(isLandscape ? 'h-5 w-5' : 'h-6 w-6')} />
            </button>
          </div>
          <div className="flex justify-center">
            <button
              onClick={onTogglePlay}
              className={cn(
                'flex items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-all hover:scale-105 hover:bg-white/30',
                isLandscape ? 'h-12 w-12' : 'h-16 w-16'
              )}
              aria-label={isPlaying ? '暂停' : '播放'}
              title={isPlaying ? '暂停 (空格)' : '播放 (空格)'}
            >
              {isPlaying ? (
                <Pause className={cn(isLandscape ? 'h-6 w-6' : 'h-8 w-8')} />
              ) : (
                <Play className={cn('ml-1', isLandscape ? 'h-6 w-6' : 'h-8 w-8')} />
              )}
            </button>
          </div>
          <div className="flex justify-center">
            <button
              onClick={onNextTrack}
              className={cn(
                'flex items-center justify-center text-white/80 transition-colors hover:text-white',
                isLandscape ? 'h-10 w-10' : 'h-12 w-12'
              )}
              aria-label="下一首"
              title="下一首 (N)"
            >
              <SkipForward className={cn(isLandscape ? 'h-5 w-5' : 'h-6 w-6')} />
            </button>
          </div>
          <div className="flex justify-center">
            {onSetPlayMode && (
              <RepeatModeButton
                playMode={playMode}
                onSetPlayMode={onSetPlayMode}
                onOpenChange={onPlayModeMenuOpenChange}
                align="end"
                iconOnly={true}
                hideChevron={true}
                className={cn(
                  'flex items-center justify-center rounded-full bg-transparent p-0 text-white/80 hover:bg-transparent hover:text-white',
                  isLandscape ? 'h-9 w-9' : 'h-10 w-10'
                )}
                itemClassName="text-sm"
              />
            )}
          </div>
        </div>

        {handleProgressChange && duration > 0 && (
          <div
            className={cn(
              'flex items-center justify-center gap-2 px-2 sm:px-4 md:px-6 lg:px-8',
              isLandscape && 'gap-1.5'
            )}
          >
            <span
              className={cn(
                'min-w-[2.5rem] text-right font-medium text-white/80 tabular-nums',
                isLandscape ? 'text-xs' : 'text-sm'
              )}
            >
              {formatTime(currentTime)}
            </span>
            {/* 可点击区域比可见轨道更高，手机上更容易拖动 */}
            <div className="group relative flex h-6 max-w-6xl flex-1 cursor-pointer items-center">
              <div className="absolute inset-x-0 h-1.5 rounded-full bg-white/20" />
              <div
                className="absolute left-0 h-1.5 rounded-full bg-white/80"
                style={{ width: `${progressPercent}%` }}
              />
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={handleProgressChange}
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="播放进度"
                aria-valuetext={`${formatTime(currentTime)} / ${formatTime(duration)}`}
              />
              <div
                className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-lg transition-opacity peer-focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                style={{ left: `calc(${progressPercent}% - 8px)` }}
              />
            </div>
            <span
              className={cn(
                'min-w-[2.5rem] font-medium text-white/80 tabular-nums',
                isLandscape ? 'text-xs' : 'text-sm'
              )}
            >
              {formatTime(duration)}
            </span>
            {onVolumeChange && (
              <VolumeSlider volume={volume} isMuted={isMuted} onVolumeChange={onVolumeChange} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
