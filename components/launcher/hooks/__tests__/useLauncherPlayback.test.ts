import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useMusicStore } from '@/stores/musicStore'
import { PREV_RESTART_THRESHOLD_SECONDS, useLauncherPlayback } from '../useLauncherPlayback'

vi.mock('../useMediaKeys', () => ({ useMediaKeys: vi.fn() }))
vi.mock('../useMediaSession', () => ({ useMediaSession: vi.fn() }))
vi.mock('../../music/useTrackLyrics', () => ({
  useTrackLyrics: () => ({
    currentLyric: '',
    lyrics: [],
    activeLyricIndex: -1,
    status: 'idle',
    hasLyrics: false,
  }),
}))

function createAudioManager(currentTime = 0) {
  const audio = { currentTime, play: vi.fn(() => Promise.resolve()) }
  return {
    audio,
    manager: {
      audioRef: { current: audio },
      isPlaying: true,
      availableTracks: [
        { path: 'a.mp3', name: 'A', duration: 100 },
        { path: 'b.mp3', name: 'B', duration: 100 },
      ],
      currentTrack: 'a.mp3',
      currentTime,
      setIsPlaying: vi.fn(),
      setCurrentTrack: vi.fn(),
      setupMediaSource: vi.fn(),
      resetCurrentTime: vi.fn(),
      switchTrack: vi.fn(),
      togglePlay: vi.fn(),
      markUserInteracted: vi.fn(),
    },
  }
}

type AudioManager = Parameters<typeof useLauncherPlayback>[0]['audioManager']

function renderPlayback(currentTime = 0) {
  const { audio, manager } = createAudioManager(currentTime)
  const { result } = renderHook(() =>
    useLauncherPlayback({ audioManager: manager as unknown as AudioManager })
  )
  return { result, audio, manager }
}

describe('useLauncherPlayback', () => {
  beforeEach(() => {
    useMusicStore.setState({ playMode: 'all' })
  })

  it('always switches to the next track on manual next, even in repeat-one mode', () => {
    useMusicStore.setState({ playMode: 'one' })
    const { result, manager } = renderPlayback()

    result.current.switchToNextTrack()

    expect(manager.switchTrack).toHaveBeenCalledWith('next')
    expect(manager.resetCurrentTime).not.toHaveBeenCalled()
  })

  it('replays the same track when it ends in repeat-one mode', () => {
    useMusicStore.setState({ playMode: 'one' })
    const { result, manager, audio } = renderPlayback()

    result.current.handleTrackEnded()

    expect(manager.resetCurrentTime).toHaveBeenCalledTimes(1)
    expect(audio.play).toHaveBeenCalledTimes(1)
    expect(manager.switchTrack).not.toHaveBeenCalled()
  })

  it('advances to the next track when a track ends in other modes', () => {
    const { result, manager } = renderPlayback()

    result.current.handleTrackEnded()

    expect(manager.switchTrack).toHaveBeenCalledWith('next')
  })

  it('restarts the current track when previous is pressed after the threshold', () => {
    const { result, manager } = renderPlayback(PREV_RESTART_THRESHOLD_SECONDS + 5)

    result.current.switchToPrevTrack()

    expect(manager.resetCurrentTime).toHaveBeenCalledTimes(1)
    expect(manager.switchTrack).not.toHaveBeenCalled()
  })

  it('goes to the previous track near the start of the current one', () => {
    const { result, manager } = renderPlayback(1)

    result.current.switchToPrevTrack()

    expect(manager.switchTrack).toHaveBeenCalledWith('prev')
    expect(manager.resetCurrentTime).not.toHaveBeenCalled()
  })
})
