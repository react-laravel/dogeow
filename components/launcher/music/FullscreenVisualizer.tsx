'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AudioVisualizer } from './visualizer'
import { cn } from '@/lib/helpers'
import { Tabs } from '@/components/ui/tabs'
import {
  useMusicStore,
  type FullscreenPanel,
  type MusicTrack,
  type PlayMode,
} from '@/stores/musicStore'
import type { LyricLine } from './lyrics'
import type { LyricsState } from './useTrackLyrics'
import {
  FullscreenVisualizerControls,
  getAdjacentVisualizerType,
} from './FullscreenVisualizerControls'

/** 方向键快进 / 快退的秒数 */
const SEEK_STEP_SECONDS = 5
/** 上下方向键调节音量的步长 */
const VOLUME_STEP = 0.05

/** 键盘事件是否来自需要自己处理按键的元素（输入框、按钮、滑块等） */
function isInteractiveTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  return ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)
}
import { FullscreenVisualizerContent } from './FullscreenVisualizerContent'

interface FullscreenVisualizerProps {
  analyserNode: AnalyserNode | null
  isPlaying: boolean
  isMuted: boolean
  /** 当前音量（0–1） */
  volume?: number
  onVolumeChange?: (volume: number) => void
  /** 跳转到指定秒数，用于方向键快进 / 快退 */
  onSeek?: (time: number) => void
  trackName: string
  onClose: () => void
  onTogglePlay: () => void
  onToggleMute: () => void
  onPrevTrack: () => void
  onNextTrack: () => void
  availableTracks?: MusicTrack[]
  currentTrack?: string
  onTrackPlay?: (trackPath: string) => void
  onTrackSelect?: (trackPath: string) => void
  playMode?: PlayMode
  onSetPlayMode?: (mode: PlayMode) => void
  currentTime?: number
  duration?: number
  handleProgressChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  formatTime?: (time: number) => string
  lyrics?: LyricLine[]
  activeLyricIndex?: number
  lyricsStatus?: LyricsState
  activePanel?: FullscreenPanel
  onActivePanelChange?: (panel: FullscreenPanel) => void
}

export function FullscreenVisualizer({
  analyserNode,
  isPlaying,
  isMuted,
  volume = 1,
  onVolumeChange,
  onSeek,
  trackName,
  onClose,
  onTogglePlay,
  onToggleMute,
  onPrevTrack,
  onNextTrack,
  availableTracks = [],
  currentTrack = '',
  onTrackPlay,
  onTrackSelect,
  playMode = 'all',
  onSetPlayMode,
  currentTime = 0,
  duration = 0,
  handleProgressChange,
  formatTime = (time: number) => {
    const mins = Math.floor(time / 60)
    const secs = Math.floor(time % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  },
  lyrics = [],
  activeLyricIndex = -1,
  lyricsStatus = 'idle',
  activePanel: controlledPanel,
  onActivePanelChange,
}: FullscreenVisualizerProps) {
  // 可视化选择持久化在 musicStore 中，下次打开全屏时沿用
  const vizType = useMusicStore(state => state.visualizerType)
  const setVizType = useMusicStore(state => state.setVisualizerType)
  const [showControls, setShowControls] = useState(true)
  const [activePanel, setActivePanel] = useState<FullscreenPanel>(controlledPanel ?? 'playlist')
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null)
  const [isPlayModeMenuOpen, setIsPlayModeMenuOpen] = useState(false)
  const [showRemainingTime, setShowRemainingTime] = useState(false)
  const [isLandscape, setIsLandscape] = useState(false)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const canShowPlaylist = Boolean((onTrackPlay || onTrackSelect) && availableTracks.length > 0)
  const resolvedPanel = canShowPlaylist ? (controlledPanel ?? activePanel) : 'lyrics'
  const currentArtist =
    availableTracks.find(track => track.path === currentTrack)?.artist?.trim() || null

  const changePanel = (panel: FullscreenPanel) => {
    setActivePanel(panel)
    onActivePanelChange?.(panel)
  }

  useEffect(() => {
    if (controlledPanel) {
      setActivePanel(controlledPanel)
    }
  }, [controlledPanel])

  // 自动隐藏控件
  const resetHideTimer = useCallback(() => {
    setShowControls(true)
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    if (resolvedPanel !== 'lyrics' || isPlayModeMenuOpen) {
      return
    }
    const timer = setTimeout(() => setShowControls(false), 3000)
    hideTimerRef.current = timer
  }, [isPlayModeMenuOpen, resolvedPanel])

  useEffect(() => {
    resetHideTimer()
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    }
  }, [resetHideTimer])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const mediaQuery = window.matchMedia('(orientation: landscape)')
    const syncOrientation = () => setIsLandscape(mediaQuery.matches)

    syncOrientation()
    mediaQuery.addEventListener('change', syncOrientation)

    return () => mediaQuery.removeEventListener('change', syncOrientation)
  }, [])

  // 键盘快捷键：Esc 退出、空格播放/暂停、←/→ 快退/快进、↑/↓ 音量、N/P 切歌、M 静音、V 切换效果
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') {
        onClose()
        return
      }
      // 焦点在按钮 / 滑块上时交给元素自身处理，避免空格触发两次、方向键冲突
      if (isInteractiveTarget(e.target)) return

      let handled = true
      switch (e.key) {
        case ' ':
        case 'k':
        case 'K':
          onTogglePlay()
          break
        case 'ArrowLeft':
          if (onSeek) onSeek(Math.max(0, currentTime - SEEK_STEP_SECONDS))
          else handled = false
          break
        case 'ArrowRight':
          if (onSeek) onSeek(Math.min(duration || Infinity, currentTime + SEEK_STEP_SECONDS))
          else handled = false
          break
        case 'ArrowUp':
          if (onVolumeChange) onVolumeChange(Math.min(1, (isMuted ? 0 : volume) + VOLUME_STEP))
          else handled = false
          break
        case 'ArrowDown':
          if (onVolumeChange) onVolumeChange(Math.max(0, (isMuted ? 0 : volume) - VOLUME_STEP))
          else handled = false
          break
        case 'n':
        case 'N':
          onNextTrack()
          break
        case 'p':
        case 'P':
          onPrevTrack()
          break
        case 'm':
        case 'M':
          onToggleMute()
          break
        case 'v':
        case 'V':
          setVizType(getAdjacentVisualizerType(vizType, e.shiftKey ? -1 : 1))
          break
        default:
          handled = false
      }

      if (handled) {
        e.preventDefault()
        resetHideTimer()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    currentTime,
    duration,
    isMuted,
    onClose,
    onNextTrack,
    onPrevTrack,
    onSeek,
    onToggleMute,
    onTogglePlay,
    onVolumeChange,
    resetHideTimer,
    setVizType,
    vizType,
    volume,
  ])

  return createPortal(
    <Tabs
      value={resolvedPanel}
      onValueChange={value => {
        changePanel(value as FullscreenPanel)
      }}
      className="safe-area-top safe-area-right safe-area-left fixed inset-0 z-[100] flex flex-col gap-0 bg-black text-white"
      onMouseMove={resetHideTimer}
      onTouchStart={resetHideTimer}
      onPointerDown={resetHideTimer}
      onFocusCapture={resetHideTimer}
    >
      {/* 可视化背景 - 全屏 */}
      <div className="absolute inset-0 bg-black">
        {analyserNode && (
          <AudioVisualizer
            analyserNode={analyserNode}
            isPlaying={isPlaying}
            type={vizType}
            barCount={64}
            showGradient={true}
            className="h-full w-full bg-black"
          />
        )}
      </div>

      {/* 中央暗角：保证歌词 / 列表文字在明亮的可视化上依然清晰 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.5)_0%,rgba(0,0,0,0.25)_45%,transparent_75%)]"
      />

      <div
        className={cn(
          'absolute inset-x-0 z-10 flex justify-center px-4 sm:px-8 lg:px-16',
          isLandscape ? 'top-28 bottom-24 items-stretch' : 'top-1/2 -translate-y-1/2'
        )}
      >
        <FullscreenVisualizerContent
          canShowPlaylist={canShowPlaylist}
          availableTracks={availableTracks}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          duration={duration}
          currentTime={currentTime}
          showRemainingTime={showRemainingTime}
          setShowRemainingTime={setShowRemainingTime}
          formatTime={formatTime}
          onTrackPlay={onTrackPlay}
          selectedArtist={selectedArtist}
          onSelectArtist={setSelectedArtist}
          lyrics={lyrics}
          activeLyricIndex={activeLyricIndex}
          lyricsStatus={lyricsStatus}
          resolvedPanel={resolvedPanel}
          isLandscape={isLandscape}
        />
      </div>

      <FullscreenVisualizerControls
        showControls={showControls}
        resolvedPanel={resolvedPanel}
        isLandscape={isLandscape}
        canShowPlaylist={canShowPlaylist}
        vizType={vizType}
        setVizType={setVizType}
        trackName={trackName}
        artistName={canShowPlaylist ? currentArtist : null}
        onArtistClick={() => {
          setSelectedArtist(currentArtist)
          changePanel('artists')
        }}
        onClose={onClose}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        volume={volume}
        onVolumeChange={onVolumeChange}
        onPrevTrack={onPrevTrack}
        onTogglePlay={onTogglePlay}
        isPlaying={isPlaying}
        onNextTrack={onNextTrack}
        onSetPlayMode={onSetPlayMode}
        playMode={playMode}
        onPlayModeMenuOpenChange={open => {
          setIsPlayModeMenuOpen(open)
          if (open) {
            setShowControls(true)
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
          } else {
            resetHideTimer()
          }
        }}
        currentTime={currentTime}
        duration={duration}
        handleProgressChange={handleProgressChange}
        formatTime={formatTime}
      />
    </Tabs>,
    document.body
  )
}
