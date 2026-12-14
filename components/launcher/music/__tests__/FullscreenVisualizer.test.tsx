import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useMusicStore } from '@/stores/musicStore'
import { FullscreenVisualizer } from '../FullscreenVisualizer'
import { getAdjacentVisualizerType, VISUALIZER_TYPES } from '../FullscreenVisualizerControls'

const visualizerSpy = vi.fn()

vi.mock('../visualizer', () => ({
  AudioVisualizer: (props: { type: string }) => {
    visualizerSpy(props)
    return <div data-testid="visualizer" data-type={props.type} />
  },
}))

vi.mock('../LyricsDisplayPanel', () => ({
  LyricsDisplayPanel: () => <div>lyrics</div>,
}))

function renderVisualizer(
  overrides: Partial<React.ComponentProps<typeof FullscreenVisualizer>> = {}
) {
  const props: React.ComponentProps<typeof FullscreenVisualizer> = {
    analyserNode: {} as AnalyserNode,
    isPlaying: true,
    isMuted: false,
    volume: 0.5,
    onVolumeChange: vi.fn(),
    onSeek: vi.fn(),
    trackName: 'Song',
    onClose: vi.fn(),
    onTogglePlay: vi.fn(),
    onToggleMute: vi.fn(),
    onPrevTrack: vi.fn(),
    onNextTrack: vi.fn(),
    currentTime: 30,
    duration: 120,
    handleProgressChange: vi.fn(),
    activePanel: 'lyrics',
    ...overrides,
  }
  render(<FullscreenVisualizer {...props} />)
  return props
}

beforeEach(() => {
  localStorage.clear()
  useMusicStore.setState({ visualizerType: 'spectrum' })
  visualizerSpy.mockClear()
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('getAdjacentVisualizerType', () => {
  it('cycles forwards and backwards through every option', () => {
    const last = VISUALIZER_TYPES[VISUALIZER_TYPES.length - 1].type

    expect(getAdjacentVisualizerType('spectrum')).toBe(VISUALIZER_TYPES[1].type)
    expect(getAdjacentVisualizerType(last)).toBe('spectrum')
    expect(getAdjacentVisualizerType('spectrum', -1)).toBe(last)
  })
})

describe('FullscreenVisualizer', () => {
  it('offers every visualizer and marks the stored one as selected', () => {
    useMusicStore.setState({ visualizerType: 'silk' })
    renderVisualizer()

    expect(screen.getAllByRole('radio')).toHaveLength(VISUALIZER_TYPES.length)
    expect(screen.getByRole('radio', { name: '雨' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByTestId('visualizer')).toHaveAttribute('data-type', 'silk')
  })

  it('switches visualizer on click and remembers the choice', () => {
    renderVisualizer()

    fireEvent.click(screen.getByRole('radio', { name: '环形' }))

    expect(screen.getByTestId('visualizer')).toHaveAttribute('data-type', 'ring')
    expect(useMusicStore.getState().visualizerType).toBe('ring')
    expect(JSON.parse(localStorage.getItem('music-storage') ?? '{}').state.visualizerType).toBe(
      'ring'
    )
  })

  it('cycles visualizers with the V key', () => {
    renderVisualizer()

    fireEvent.keyDown(window, { key: 'v' })
    expect(useMusicStore.getState().visualizerType).toBe(VISUALIZER_TYPES[1].type)

    fireEvent.keyDown(window, { key: 'V', shiftKey: true })
    expect(useMusicStore.getState().visualizerType).toBe('spectrum')
  })

  it('handles playback keyboard shortcuts', () => {
    const props = renderVisualizer()

    fireEvent.keyDown(window, { key: ' ' })
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    fireEvent.keyDown(window, { key: 'ArrowUp' })
    fireEvent.keyDown(window, { key: 'ArrowDown' })
    fireEvent.keyDown(window, { key: 'n' })
    fireEvent.keyDown(window, { key: 'p' })
    fireEvent.keyDown(window, { key: 'm' })
    fireEvent.keyDown(window, { key: 'Escape' })

    expect(props.onTogglePlay).toHaveBeenCalledTimes(1)
    expect(props.onSeek).toHaveBeenNthCalledWith(1, 35)
    expect(props.onSeek).toHaveBeenNthCalledWith(2, 25)
    expect(props.onVolumeChange).toHaveBeenNthCalledWith(1, 0.55)
    expect(props.onVolumeChange).toHaveBeenNthCalledWith(2, 0.45)
    expect(props.onNextTrack).toHaveBeenCalledTimes(1)
    expect(props.onPrevTrack).toHaveBeenCalledTimes(1)
    expect(props.onToggleMute).toHaveBeenCalledTimes(1)
    expect(props.onClose).toHaveBeenCalledTimes(1)
  })

  it('does not toggle playback twice when space is pressed on a focused button', () => {
    const props = renderVisualizer()

    fireEvent.keyDown(screen.getByRole('button', { name: '下一首' }), { key: ' ' })

    expect(props.onTogglePlay).not.toHaveBeenCalled()
  })

  it('makes hidden controls non-clickable and reveals them on pointer down', () => {
    vi.useFakeTimers()
    renderVisualizer()
    const controls = screen.getByTestId('fullscreen-controls')
    expect(controls).toHaveAttribute('data-visible', 'true')

    act(() => {
      vi.advanceTimersByTime(3100)
    })
    expect(controls).toHaveAttribute('data-visible', 'false')
    for (const bar of Array.from(controls.children)) {
      expect(bar.className).toContain('pointer-events-none')
    }

    fireEvent.pointerDown(controls.parentElement as HTMLElement)
    expect(controls).toHaveAttribute('data-visible', 'true')
  })

  it('changes volume from the slider', () => {
    const props = renderVisualizer()

    fireEvent.change(screen.getByRole('slider', { name: '音量' }), { target: { value: '0.8' } })

    expect(props.onVolumeChange).toHaveBeenCalledWith(0.8)
  })

  describe('artists panel', () => {
    const tracks = [
      {
        path: '/music/a.mp3',
        name: '春庭雪 - 等什么君(邓寓君)',
        title: '春庭雪',
        artist: '等什么君(邓寓君)',
        cover: 'https://cdn.example.com/a.jpg',
        duration: 200,
      },
      {
        path: '/music/b.mp3',
        name: '晴天 - 周杰伦',
        title: '晴天',
        artist: '周杰伦',
        cover: null,
        duration: 260,
      },
      {
        path: '/music/c.mp3',
        name: '关山酒 - 等什么君(邓寓君)',
        title: '关山酒',
        artist: '等什么君(邓寓君)',
        cover: null,
        duration: 220,
      },
    ]

    const renderWithTracks = () =>
      renderVisualizer({
        activePanel: undefined,
        onActivePanelChange: vi.fn(),
        availableTracks: tracks,
        currentTrack: '/music/b.mp3',
        onTrackPlay: vi.fn(),
      })

    it('opens the current artist from the header and plays their songs', () => {
      const props = renderWithTracks()

      fireEvent.click(screen.getByTitle('查看 周杰伦 的歌曲'))

      expect(props.onActivePanelChange).toHaveBeenCalledWith('artists')
      expect(screen.getByRole('heading', { name: '周杰伦' })).toBeInTheDocument()
      expect(screen.getByText('1 首')).toBeInTheDocument()
      // 歌手页只显示歌名，不重复歌手
      expect(screen.getByText('晴天')).toBeInTheDocument()

      fireEvent.click(screen.getAllByRole('button', { name: '暂停 晴天 - 周杰伦' })[0])
      expect(props.onTrackPlay).toHaveBeenCalledWith('/music/b.mp3')
    })

    it('lists artists with covers and opens one from the grid', () => {
      renderWithTracks()
      fireEvent.click(screen.getByTitle('查看 周杰伦 的歌曲'))
      fireEvent.click(screen.getByRole('button', { name: '返回歌手列表' }))

      const artistButton = screen.getByRole('button', { name: '等什么君(邓寓君)，2 首' })
      expect(artistButton.querySelector('img')?.getAttribute('src')).toContain(
        encodeURIComponent('https://cdn.example.com/a.jpg')
      )
      // 没有封面的歌手显示首字
      expect(screen.getByRole('button', { name: '周杰伦，1 首' })).toHaveTextContent('周')

      fireEvent.click(artistButton)
      expect(screen.getByRole('heading', { name: '等什么君(邓寓君)' })).toBeInTheDocument()
      expect(screen.getByText('春庭雪')).toBeInTheDocument()
      expect(screen.getByText('关山酒')).toBeInTheDocument()
    })
  })
})
