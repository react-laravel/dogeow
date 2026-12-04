'use client'

import React, { useEffect, useRef } from 'react'
import { cn } from '@/lib/helpers'
import type { AudioVisualizerProps, VisualizerType } from './types'
import { drawBarSingle, drawBars, drawBars6 } from './drawBars'
import { drawWave, drawWaveformHistory } from './drawWave'
import { drawSpectrum } from './drawSpectrum'
import { drawParticles, drawSilk, type RainDrop } from './drawAmbient'
import { drawRing, createRingState } from './drawRing'
import { drawOscilloscope } from './drawOscilloscope'
import { drawMirror, createMirrorState } from './drawMirror'
import { drawPulse, createPulseState } from './drawPulse'
import { downsampleBins, LEGACY_BIN_COUNT } from './audioData'
import { getPrimaryColor } from './colors'
import { createPalette, type VisualizerPalette } from './palette'
import type { VisualizerFrame } from './frame'

const MAX_HISTORY_LENGTH = 200
/** 主题色每隔多久重新读取一次（毫秒），以便跟随节日皮肤 / 深浅色切换 */
const PALETTE_REFRESH_MS = 1000
/** 「减少动态效果」时的最小帧间隔（约 12fps） */
const REDUCED_MOTION_FRAME_MS = 1000 / 12

/** 使用完整分辨率数据和统一 frame 输入的新版可视化 */
const MODERN_TYPES = new Set<VisualizerType>(['ring', 'oscilloscope', 'mirror', 'pulse'])

export const isModernVisualizer = (type: VisualizerType) => MODERN_TYPES.has(type)

const getReducedMotionQuery = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null

export const AudioVisualizerCanvas: React.FC<AudioVisualizerProps> = ({
  analyserNode,
  isPlaying,
  type = 'bars6',
  className,
  barCount = 32,
  barWidth = 3,
  barGap = 2,
  barColor = '#3b82f6',
  showGradient = true,
  fitWidth = false,
  barFillRatio = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number | null>(null)
  const dataArrayRef = useRef<Uint8Array | null>(null)
  const legacyArrayRef = useRef<Uint8Array>(new Uint8Array(LEGACY_BIN_COUNT))
  const timeArrayRef = useRef<Uint8Array | null>(null)
  const prevTypeRef = useRef<VisualizerType>(type)
  const waveformHistoryRef = useRef<number[][]>([])
  const particlesRef = useRef<
    Array<{ x: number; y: number; z: number; prevX: number; prevY: number }>
  >([])
  const silkPointsRef = useRef<RainDrop[]>([])
  const spectrumSmoothedRef = useRef<Float32Array | null>(null)
  const ringStateRef = useRef(createRingState())
  const mirrorStateRef = useRef(createMirrorState())
  const pulseStateRef = useRef(createPulseState())
  const paletteRef = useRef<{ palette: VisualizerPalette; readAt: number } | null>(null)
  const animationTimeRef = useRef(0)

  useEffect(() => {
    if (analyserNode) {
      dataArrayRef.current = new Uint8Array(analyserNode.frequencyBinCount)
      timeArrayRef.current = new Uint8Array(
        analyserNode.fftSize || analyserNode.frequencyBinCount * 2
      )
    }
  }, [analyserNode])

  useEffect(() => {
    if (!isPlaying || !analyserNode) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
      return
    }

    const reducedMotionQuery = getReducedMotionQuery()
    let previousFrameTime: number | null = null
    let lastDrawTime = 0

    const getPalette = (now: number) => {
      const cached = paletteRef.current
      if (!cached || now - cached.readAt > PALETTE_REFRESH_MS) {
        paletteRef.current = { palette: createPalette(getPrimaryColor()), readAt: now }
      }
      return (paletteRef.current as { palette: VisualizerPalette }).palette
    }

    const draw = (now = performance.now()) => {
      animationFrameRef.current = null
      if (!canvasRef.current || !dataArrayRef.current) return
      // 页面隐藏时不再排下一帧，等 visibilitychange 恢复
      if (typeof document !== 'undefined' && document.hidden) {
        previousFrameTime = null
        return
      }

      const reducedMotion = Boolean(reducedMotionQuery?.matches)
      if (reducedMotion && lastDrawTime && now - lastDrawTime < REDUCED_MOTION_FRAME_MS) {
        animationFrameRef.current = requestAnimationFrame(draw)
        return
      }
      lastDrawTime = now

      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const displayWidth = Math.ceil(rect.width)
      const displayHeight = Math.ceil(rect.height)

      if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
        canvas.width = displayWidth * dpr
        canvas.height = displayHeight * dpr
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.scale(dpr, dpr)
      }

      const width = displayWidth
      const height = displayHeight
      const frequency = dataArrayRef.current
      // 限制单帧步长，避免切回标签页后粒子「瞬移」
      const deltaSeconds =
        previousFrameTime === null ? 0 : Math.min(0.1, (now - previousFrameTime) / 1000)
      previousFrameTime = now
      animationTimeRef.current += deltaSeconds

      analyserNode.getByteFrequencyData(frequency as Uint8Array<ArrayBuffer>)

      if (prevTypeRef.current !== type) {
        ctx.clearRect(0, 0, width, height)
        prevTypeRef.current = type
      }

      if (isModernVisualizer(type)) {
        const timeDomain = timeArrayRef.current ?? new Uint8Array(0)
        if (type === 'oscilloscope' && timeDomain.length > 0) {
          analyserNode.getByteTimeDomainData(timeDomain as Uint8Array<ArrayBuffer>)
        }
        const frame: VisualizerFrame = {
          ctx,
          width,
          height,
          frequency,
          timeDomain,
          palette: getPalette(now),
          deltaSeconds,
          time: animationTimeRef.current,
          reducedMotion,
        }

        switch (type) {
          case 'ring':
            drawRing(frame, ringStateRef.current)
            break
          case 'oscilloscope':
            drawOscilloscope(frame)
            break
          case 'mirror':
            drawMirror(frame, mirrorStateRef.current)
            break
          case 'pulse':
            drawPulse(frame, pulseStateRef.current)
            break
        }
      } else {
        // 旧版效果按 32 个频段设计，保持原有观感
        const dataArray =
          frequency.length === LEGACY_BIN_COUNT
            ? frequency
            : downsampleBins(frequency, legacyArrayRef.current)

        switch (type) {
          case 'bars':
            drawBars(ctx, dataArray, width, height, {
              barCount,
              barWidth,
              barGap,
              barColor,
              showGradient,
              fitWidth,
              barFillRatio,
            })
            break
          case 'bars6':
            drawBars6(ctx, dataArray, width, height)
            break
          case 'barSingle':
            drawBarSingle(ctx, dataArray, width, height)
            break
          case 'spectrum':
            // 频谱按比例取样，直接使用完整分辨率，避免 64 根柱子两两相同
            drawSpectrum(ctx, frequency, width, height, spectrumSmoothedRef)
            break
          case 'waveform':
            drawWaveformHistory(
              ctx,
              dataArray,
              width,
              height,
              waveformHistoryRef,
              MAX_HISTORY_LENGTH
            )
            break
          case 'particles':
            drawParticles(ctx, dataArray, width, height, particlesRef)
            break
          case 'silk':
            drawSilk(ctx, dataArray, width, height, silkPointsRef, canvasRef.current, deltaSeconds)
            break
          default:
            drawWave(ctx, dataArray, width, height)
            break
        }
      }

      animationFrameRef.current = requestAnimationFrame(draw)
    }

    const handleVisibilityChange = () => {
      if (!document.hidden && animationFrameRef.current === null) {
        animationFrameRef.current = requestAnimationFrame(draw)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    draw()

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
    }
  }, [
    analyserNode,
    barColor,
    barCount,
    barFillRatio,
    barGap,
    barWidth,
    fitWidth,
    isPlaying,
    showGradient,
    type,
  ])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('h-full w-full', className)}
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  )
}
