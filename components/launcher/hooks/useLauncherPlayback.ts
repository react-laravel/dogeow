import { useMemo, useCallback } from 'react'
import { useMusicStore } from '@/stores/musicStore'
import { useMediaKeys } from './useMediaKeys'
import { useMediaSession } from './useMediaSession'
import { useTrackLyrics } from '../music/useTrackLyrics'
import type { useAudioManager } from '@/hooks/useAudioManager'

/** 「上一首」在播放超过该秒数时改为回到本曲开头 */
export const PREV_RESTART_THRESHOLD_SECONDS = 3

interface UseLauncherPlaybackOptions {
  audioManager: ReturnType<typeof useAudioManager>
}

export function useLauncherPlayback({ audioManager }: UseLauncherPlaybackOptions) {
  const { playMode } = useMusicStore()
  const {
    audioRef,
    isPlaying,
    availableTracks,
    currentTrack,
    currentTime,
    setIsPlaying,
    setCurrentTrack,
    setupMediaSource,
    resetCurrentTime,
    switchTrack,
    togglePlay,
    markUserInteracted,
  } = audioManager

  // 手动切到下一首：始终换歌，单曲循环只作用于自然播放结束
  const switchToNextTrack = useCallback(() => switchTrack('next'), [switchTrack])

  // 播放结束：单曲循环时从头重播，其余模式切到下一首
  const handleTrackEnded = useCallback(() => {
    if (playMode === 'one') {
      resetCurrentTime()
      const audioElement = audioRef.current
      if (audioElement) {
        audioElement.play().catch(console.error)
      }
    } else {
      switchTrack('next')
    }
  }, [playMode, resetCurrentTime, audioRef, switchTrack])

  // 上一首：已播放超过阈值时先回到本曲开头（与常见播放器一致）
  const switchToPrevTrack = useCallback(() => {
    const audioElement = audioRef.current
    if (audioElement && audioElement.currentTime > PREV_RESTART_THRESHOLD_SECONDS) {
      resetCurrentTime()
      return
    }

    switchTrack('prev')
  }, [audioRef, resetCurrentTime, switchTrack])

  const currentTrackInfo = useMemo(
    () => availableTracks.find(track => track.path === currentTrack),
    [availableTracks, currentTrack]
  )

  const handleFullscreenTrackPlay = useCallback(
    (trackPath: string) => {
      markUserInteracted()

      if (trackPath === currentTrack) {
        if (!audioRef.current?.src) {
          setupMediaSource()
          setIsPlaying(true)
          return
        }

        togglePlay()
        return
      }

      setCurrentTrack?.(trackPath)
      setIsPlaying(true)
    },
    [
      markUserInteracted,
      currentTrack,
      audioRef,
      setupMediaSource,
      setCurrentTrack,
      setIsPlaying,
      togglePlay,
    ]
  )

  const {
    currentLyric,
    lyrics,
    activeLyricIndex,
    status: lyricsStatus,
    hasLyrics,
  } = useTrackLyrics(currentTrack || '', currentTime, currentTrackInfo?.hasLyrics)

  useMediaKeys({ togglePlay, switchToPrevTrack, switchToNextTrack })

  useMediaSession({
    currentTrack,
    availableTracks,
    isPlaying,
    togglePlay,
    switchToPrevTrack,
    switchToNextTrack,
  })

  return {
    switchToNextTrack,
    handleTrackEnded,
    switchToPrevTrack,
    handleFullscreenTrackPlay,
    currentLyric,
    lyrics,
    activeLyricIndex,
    lyricsStatus,
    hasLyrics,
  }
}
