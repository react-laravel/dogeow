import { getBandEnergy, logBinIndex, smoothTowards } from './audioData'
import type { VisualizerFrame } from './frame'
import { paletteColor } from './palette'

export interface RingState {
  smoothed: Float32Array | null
  rotation: number
  bass: number
}

export const createRingState = (): RingState => ({ smoothed: null, rotation: 0, bass: 0 })

const BARS_PER_HALF = 64

/** 环形频谱：左右对称的放射状频谱，中心光盘随低音呼吸 */
export function drawRing(frame: VisualizerFrame, state: RingState) {
  const { ctx, width, height, frequency, palette, deltaSeconds, reducedMotion } = frame
  ctx.clearRect(0, 0, width, height)

  if (!state.smoothed || state.smoothed.length !== BARS_PER_HALF) {
    state.smoothed = new Float32Array(BARS_PER_HALF)
  }
  const smoothed = state.smoothed
  for (let i = 0; i < BARS_PER_HALF; i++) {
    const raw = frequency[logBinIndex(i, BARS_PER_HALF, frequency.length)] / 255
    smoothed[i] = smoothTowards(smoothed[i], raw, 0.45, 0.1)
  }

  state.bass = smoothTowards(state.bass, getBandEnergy(frequency, 0, 0.06), 0.6, 0.08)
  if (!reducedMotion) {
    state.rotation = (state.rotation + deltaSeconds * (0.06 + state.bass * 0.25)) % (Math.PI * 2)
  }

  const cx = width / 2
  const cy = height / 2
  const minSide = Math.min(width, height)
  const baseRadius = minSide * 0.17 * (1 + state.bass * (reducedMotion ? 0.04 : 0.12))
  const maxLength = minSide * 0.27

  // 中心光盘
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius * 1.6)
  glow.addColorStop(0, paletteColor(palette, 0.05 + state.bass * 0.1))
  glow.addColorStop(0.62, paletteColor(palette, 0.22 + state.bass * 0.25, 0, 8))
  glow.addColorStop(1, paletteColor(palette, 0))
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(cx, cy, baseRadius * 1.6, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(state.rotation)
  ctx.lineCap = 'round'

  const total = BARS_PER_HALF * 2
  const lineWidth = Math.max(1.2, ((Math.PI * 2 * baseRadius) / total) * 0.5)
  ctx.lineWidth = lineWidth

  for (let i = 0; i < total; i++) {
    // 左右镜像：低频在顶部，向下逐渐过渡到高频
    const band = i < BARS_PER_HALF ? i : total - 1 - i
    const value = smoothed[band]
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2
    const length = 2 + value * maxLength
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    ctx.strokeStyle = paletteColor(
      palette,
      0.35 + value * 0.65,
      (band / BARS_PER_HALF) * 50,
      value * 12
    )
    ctx.beginPath()
    ctx.moveTo(cos * baseRadius, sin * baseRadius)
    ctx.lineTo(cos * (baseRadius + length), sin * (baseRadius + length))
    ctx.stroke()
  }

  // 内圈细环
  ctx.lineWidth = 1.5
  ctx.strokeStyle = paletteColor(palette, 0.5 + state.bass * 0.4, 0, 15)
  ctx.beginPath()
  ctx.arc(0, 0, baseRadius - 6, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}
