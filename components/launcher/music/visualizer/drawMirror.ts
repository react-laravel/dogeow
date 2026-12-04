import { logBinIndex, smoothTowards } from './audioData'
import { frameDecay, type VisualizerFrame } from './frame'
import { paletteColor } from './palette'

export interface MirrorState {
  smoothed: Float32Array | null
  peaks: Float32Array | null
}

export const createMirrorState = (): MirrorState => ({ smoothed: null, peaks: null })

/** 镜像柱状：以水平中线上下对称、从屏幕中央向两侧展开（中间低频，两侧高频），带缓降峰值帽 */
export function drawMirror(frame: VisualizerFrame, state: MirrorState) {
  const { ctx, width, height, frequency, palette, deltaSeconds } = frame
  ctx.clearRect(0, 0, width, height)

  // 根据宽度决定每侧柱子数量：手机约 20 根，桌面最多 48 根
  const perSide = Math.max(16, Math.min(48, Math.floor(width / 2 / 14)))
  if (!state.smoothed || state.smoothed.length !== perSide) {
    state.smoothed = new Float32Array(perSide)
    state.peaks = new Float32Array(perSide)
  }
  const smoothed = state.smoothed
  const peaks = state.peaks as Float32Array
  const peakFall = 1 - frameDecay(0.985, deltaSeconds)

  const midY = height / 2
  const maxHalf = height * 0.4
  const slot = width / 2 / perSide
  const barWidth = Math.max(2, slot * 0.62)
  const radius = Math.min(barWidth / 2, 4)

  for (let i = 0; i < perSide; i++) {
    const raw = frequency[logBinIndex(i, perSide, frequency.length)] / 255
    smoothed[i] = smoothTowards(smoothed[i], raw, 0.5, 0.14)
    peaks[i] = Math.max(smoothed[i], peaks[i] - peakFall)

    const value = smoothed[i]
    const half = Math.max(2, value * maxHalf)
    const hueShift = (i / perSide) * 60
    const gradient = ctx.createLinearGradient(0, midY - half, 0, midY + half)
    gradient.addColorStop(0, paletteColor(palette, 0.9, hueShift, 14))
    gradient.addColorStop(0.5, paletteColor(palette, 0.55 + value * 0.4, hueShift))
    gradient.addColorStop(1, paletteColor(palette, 0.9, hueShift, 14))
    ctx.fillStyle = gradient

    const peakY = peaks[i] * maxHalf + 6
    for (const side of [-1, 1]) {
      const x = width / 2 + side * (i * slot + slot / 2) - barWidth / 2
      ctx.beginPath()
      if (ctx.roundRect) {
        ctx.roundRect(x, midY - half, barWidth, half * 2, radius)
      } else {
        ctx.rect(x, midY - half, barWidth, half * 2)
      }
      ctx.fill()

      // 峰值帽（上下各一）
      ctx.fillStyle = paletteColor(palette, 0.85, hueShift, 25)
      ctx.fillRect(x, midY - peakY - 2, barWidth, 2)
      ctx.fillRect(x, midY + peakY, barWidth, 2)
      ctx.fillStyle = gradient
    }
  }

  // 中线
  ctx.fillStyle = paletteColor(palette, 0.35, 0, 20)
  ctx.fillRect(0, midY - 0.5, width, 1)
}
