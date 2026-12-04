import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AudioVisualizerCanvas, isModernVisualizer } from '../AudioVisualizerCanvas'

const drawRing = vi.fn()
const drawSpectrum = vi.fn()
const drawBars = vi.fn()
const drawOscilloscope = vi.fn()

vi.mock('../drawRing', () => ({
  drawRing: (...args: unknown[]) => drawRing(...args),
  createRingState: () => ({}),
}))
vi.mock('../drawMirror', () => ({ drawMirror: vi.fn(), createMirrorState: () => ({}) }))
vi.mock('../drawPulse', () => ({ drawPulse: vi.fn(), createPulseState: () => ({}) }))
vi.mock('../drawOscilloscope', () => ({
  drawOscilloscope: (...args: unknown[]) => drawOscilloscope(...args),
}))
vi.mock('../drawSpectrum', () => ({
  drawSpectrum: (...args: unknown[]) => drawSpectrum(...args),
}))
vi.mock('../drawBars', () => ({
  drawBars: (...args: unknown[]) => drawBars(...args),
  drawBars6: vi.fn(),
  drawBarSingle: vi.fn(),
}))

function createAnalyser(binCount = 128) {
  return {
    frequencyBinCount: binCount,
    fftSize: binCount * 2,
    getByteFrequencyData: vi.fn((array: Uint8Array) => array.fill(100)),
    getByteTimeDomainData: vi.fn((array: Uint8Array) => array.fill(128)),
  } as unknown as AnalyserNode
}

let rafCallbacks: FrameRequestCallback[] = []
let hidden = false
let reducedMotion = false

const flushFrame = (time = performance.now()) => {
  const callbacks = rafCallbacks
  rafCallbacks = []
  callbacks.forEach(callback => callback(time))
}

beforeEach(() => {
  rafCallbacks = []
  hidden = false
  reducedMotion = false
  vi.clearAllMocks()
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn((callback: FrameRequestCallback) => {
      rafCallbacks.push(callback)
      return rafCallbacks.length
    })
  )
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('reduced-motion') ? reducedMotion : false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    scale: vi.fn(),
  } as unknown as CanvasRenderingContext2D)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('AudioVisualizerCanvas', () => {
  it('classifies the new full-resolution visualizers', () => {
    expect(isModernVisualizer('ring')).toBe(true)
    expect(isModernVisualizer('oscilloscope')).toBe(true)
    expect(isModernVisualizer('spectrum')).toBe(false)
    expect(isModernVisualizer('bars6')).toBe(false)
  })

  it('draws the selected modern renderer with theme palette and full-resolution data', () => {
    render(<AudioVisualizerCanvas analyserNode={createAnalyser()} isPlaying={true} type="ring" />)

    expect(drawRing).toHaveBeenCalledTimes(1)
    const frame = drawRing.mock.calls[0][0]
    expect(frame.frequency).toHaveLength(128)
    expect(frame.palette).toEqual(
      expect.objectContaining({ hue: expect.any(Number), lightness: expect.any(Number) })
    )
    expect(frame.reducedMotion).toBe(false)
  })

  it('reads time-domain data only for the oscilloscope', () => {
    const analyser = createAnalyser()
    render(<AudioVisualizerCanvas analyserNode={analyser} isPlaying={true} type="oscilloscope" />)

    expect(drawOscilloscope).toHaveBeenCalledTimes(1)
    expect(analyser.getByteTimeDomainData).toHaveBeenCalledTimes(1)
    expect(drawOscilloscope.mock.calls[0][0].timeDomain).toHaveLength(256)
  })

  it('downsamples data to 32 bins for the legacy bar renderer', () => {
    render(<AudioVisualizerCanvas analyserNode={createAnalyser()} isPlaying={true} type="bars" />)

    expect(drawBars).toHaveBeenCalledTimes(1)
    expect(drawBars.mock.calls[0][1]).toHaveLength(32)
  })

  it('switches renderer when the type prop changes', () => {
    const analyser = createAnalyser()
    const { rerender } = render(
      <AudioVisualizerCanvas analyserNode={analyser} isPlaying={true} type="spectrum" />
    )
    expect(drawSpectrum).toHaveBeenCalledTimes(1)

    rerender(<AudioVisualizerCanvas analyserNode={analyser} isPlaying={true} type="ring" />)
    expect(drawRing).toHaveBeenCalledTimes(1)
  })

  it('does not animate while paused', () => {
    render(<AudioVisualizerCanvas analyserNode={createAnalyser()} isPlaying={false} type="ring" />)

    expect(drawRing).not.toHaveBeenCalled()
    expect(requestAnimationFrame).not.toHaveBeenCalled()
  })

  it('stops scheduling frames while the page is hidden and resumes when visible', () => {
    render(<AudioVisualizerCanvas analyserNode={createAnalyser()} isPlaying={true} type="ring" />)
    expect(drawRing).toHaveBeenCalledTimes(1)
    expect(rafCallbacks).toHaveLength(1)

    hidden = true
    act(() => flushFrame())
    expect(drawRing).toHaveBeenCalledTimes(1)
    expect(rafCallbacks).toHaveLength(0)

    hidden = false
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(rafCallbacks).toHaveLength(1)
    act(() => flushFrame())
    expect(drawRing).toHaveBeenCalledTimes(2)
  })

  it('throttles frames and flags reduced motion when the user prefers it', () => {
    reducedMotion = true
    const start = performance.now()
    render(<AudioVisualizerCanvas analyserNode={createAnalyser()} isPlaying={true} type="ring" />)

    expect(drawRing).toHaveBeenCalledTimes(1)
    expect(drawRing.mock.calls[0][0].reducedMotion).toBe(true)

    // 16ms 后的帧会被跳过，100ms 后才会再次绘制
    act(() => flushFrame(start + 16))
    expect(drawRing).toHaveBeenCalledTimes(1)
    act(() => flushFrame(start + 200))
    expect(drawRing).toHaveBeenCalledTimes(2)
  })
})
