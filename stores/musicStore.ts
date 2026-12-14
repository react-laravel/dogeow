import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface MusicTrack {
  path: string
  name: string
  duration: number
  hasLyrics?: boolean
  /** 按「歌名 - 歌手」从文件名解析出的歌名 */
  title?: string
  /** 歌手，文件名里没有时为 null */
  artist?: string | null
  /** 与音频同名的封面图片地址 */
  cover?: string | null
}

/** 全屏播放器的内容面板 */
export type FullscreenPanel = 'artists' | 'playlist' | 'lyrics'

// 播放模式类型
export type PlayMode = 'none' | 'all' | 'one' | 'shuffle'
export type AudioPlaybackMode = 'auto' | 'visualizer' | 'native'

/** 全屏播放器可选的可视化效果 */
export const FULLSCREEN_VISUALIZER_TYPES = [
  'spectrum',
  'ring',
  'bars6',
  'particles',
  'silk',
] as const
export type FullscreenVisualizerType = (typeof FULLSCREEN_VISUALIZER_TYPES)[number]
export const DEFAULT_FULLSCREEN_VISUALIZER: FullscreenVisualizerType = 'spectrum'

interface PersistedMusicState {
  currentTrack: string
  volume: number
  playMode: PlayMode
  audioPlaybackMode: AudioPlaybackMode
  visualizerType: FullscreenVisualizerType
}

interface MusicState {
  currentTrack: string
  volume: number
  availableTracks: MusicTrack[]
  isPlaying: boolean
  playMode: PlayMode
  audioPlaybackMode: AudioPlaybackMode
  visualizerType: FullscreenVisualizerType
  setCurrentTrack: (track: string) => void
  setVolume: (volume: number) => void
  setAvailableTracks: (tracks: MusicTrack[]) => void
  setIsPlaying: (isPlaying: boolean) => void
  setPlayMode: (mode: PlayMode) => void
  setAudioPlaybackMode: (mode: AudioPlaybackMode) => void
  setVisualizerType: (type: FullscreenVisualizerType) => void
}

const normalizePlayMode = (value: unknown): PlayMode => {
  if (value === 'none' || value === 'all' || value === 'one' || value === 'shuffle') {
    return value
  }

  return 'all'
}

const normalizeAudioPlaybackMode = (value: unknown): AudioPlaybackMode => {
  if (value === 'auto' || value === 'visualizer' || value === 'native') {
    return value
  }

  return 'auto'
}

export const normalizeVisualizerType = (value: unknown): FullscreenVisualizerType =>
  (FULLSCREEN_VISUALIZER_TYPES as readonly unknown[]).includes(value)
    ? (value as FullscreenVisualizerType)
    : DEFAULT_FULLSCREEN_VISUALIZER

export const useMusicStore = create<MusicState>()(
  persist(
    set => ({
      currentTrack: '',
      volume: 0.5,
      availableTracks: [],
      isPlaying: false,
      playMode: 'all',
      audioPlaybackMode: 'auto',
      visualizerType: DEFAULT_FULLSCREEN_VISUALIZER,
      setCurrentTrack: (track: string) => set({ currentTrack: track }),
      setVolume: (volume: number) => set({ volume }),
      setAvailableTracks: (tracks: MusicTrack[]) => set({ availableTracks: tracks }),
      setIsPlaying: (isPlaying: boolean) => set({ isPlaying }),
      setPlayMode: (mode: PlayMode) => set({ playMode: mode }),
      setAudioPlaybackMode: (audioPlaybackMode: AudioPlaybackMode) => set({ audioPlaybackMode }),
      setVisualizerType: (visualizerType: FullscreenVisualizerType) =>
        set({ visualizerType: normalizeVisualizerType(visualizerType) }),
    }),
    {
      name: 'music-storage',
      version: 3,
      partialize: state => ({
        currentTrack: state.currentTrack,
        volume: state.volume,
        playMode: state.playMode,
        audioPlaybackMode: state.audioPlaybackMode,
        visualizerType: state.visualizerType,
      }),
      migrate: persistedState => {
        const state = persistedState as Partial<MusicState> | undefined

        return {
          currentTrack: typeof state?.currentTrack === 'string' ? state.currentTrack : '',
          volume: typeof state?.volume === 'number' ? state.volume : 0.5,
          playMode: normalizePlayMode(state?.playMode),
          audioPlaybackMode: normalizeAudioPlaybackMode(state?.audioPlaybackMode),
          visualizerType: normalizeVisualizerType(state?.visualizerType),
        } satisfies PersistedMusicState
      },
      merge: (persistedState, currentState) => {
        const state = persistedState as Partial<PersistedMusicState> | undefined

        return {
          ...currentState,
          currentTrack:
            typeof state?.currentTrack === 'string'
              ? state.currentTrack
              : currentState.currentTrack,
          volume: typeof state?.volume === 'number' ? state.volume : currentState.volume,
          playMode: normalizePlayMode(state?.playMode ?? currentState.playMode),
          audioPlaybackMode: normalizeAudioPlaybackMode(
            state?.audioPlaybackMode ?? currentState.audioPlaybackMode
          ),
          visualizerType: normalizeVisualizerType(
            state?.visualizerType ?? currentState.visualizerType
          ),
          availableTracks: [],
          isPlaying: false,
        }
      },
    }
  )
)
