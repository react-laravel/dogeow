import { getBandEnergy } from './audioData'
import type { VisualizerFrame } from './frame'
import { paletteColor } from './palette'

/** 波形示波器：时域波形 + 余辉拖尾，类似老式示波器的荧光屏 */
export function drawOscilloscope(frame: VisualizerFrame) {
  const { ctx, width, height, timeDomain, frequency, palette, reducedMotion } = frame

  // 余辉：用半透明黑色覆盖上一帧，而不是完全清除
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = reducedMotion ? 'rgba(0, 0, 0, 1)' : 'rgba(0, 0, 0, 0.28)'
  ctx.fillRect(0, 0, width, height)

  const midY = height / 2
  const energy = getBandEnergy(frequency, 0, 0.5)

  // 网格
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'
  ctx.lineWidth = 1
  ctx.beginPath()
  const gridStep = Math.max(40, Math.round(Math.min(width, height) / 8))
  for (let x = (width / 2) % gridStep; x < width; x += gridStep) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
  }
  for (let y = midY % gridStep; y < height; y += gridStep) {
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
  }
  ctx.stroke()

  const sampleCount = timeDomain.length
  if (sampleCount < 2) return

  const amplitude = height * 0.36
  const step = width / (sampleCount - 1)

  const tracePath = (invert: boolean) => {
    ctx.beginPath()
    for (let i = 0; i < sampleCount; i++) {
      const sample = (timeDomain[i] - 128) / 128
      const x = i * step
      const y = midY + (invert ? -sample : sample) * amplitude
      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        // 用中点二次曲线连线，低采样数下也保持平滑
        const prevX = (i - 1) * step
        const prevSample = (timeDomain[i - 1] - 128) / 128
        const prevY = midY + (invert ? -prevSample : prevSample) * amplitude
        ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2)
      }
    }
    ctx.lineTo(width, midY + ((timeDomain[sampleCount - 1] - 128) / 128) * amplitude)
  }

  ctx.globalCompositeOperation = 'lighter'
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  // 镜像的暗色辅助波形
  tracePath(true)
  ctx.strokeStyle = paletteColor(palette, 0.25, 40)
  ctx.lineWidth = 1.5
  ctx.stroke()

  // 外层光晕 + 主波形
  tracePath(false)
  ctx.strokeStyle = paletteColor(palette, 0.22 + energy * 0.3)
  ctx.lineWidth = 8 + energy * 10
  ctx.stroke()
  ctx.strokeStyle = paletteColor(palette, 0.95, 0, 18)
  ctx.lineWidth = 2.2
  ctx.stroke()

  ctx.globalCompositeOperation = 'source-over'
}
