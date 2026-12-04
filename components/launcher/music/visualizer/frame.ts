import type { VisualizerPalette } from './palette'

/** 新版可视化每帧共用的输入 */
export interface VisualizerFrame {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  /** 完整分辨率的频谱数据（0–255） */
  frequency: Uint8Array
  /** 时域波形数据（128 为静音中线） */
  timeDomain: Uint8Array
  palette: VisualizerPalette
  /** 距上一帧的秒数（首帧为 0），用于与帧率无关的动画 */
  deltaSeconds: number
  /** 动画累计时间（秒） */
  time: number
  /** 用户开启「减少动态效果」时为 true：减少粒子与运动幅度 */
  reducedMotion: boolean
}

/** 按 deltaSeconds 把「每 60fps 帧」的衰减系数换算成当前帧的系数 */
export function frameDecay(perFrame: number, deltaSeconds: number) {
  const frames = deltaSeconds > 0 ? Math.min(4, deltaSeconds * 60) : 1
  return Math.pow(perFrame, frames)
}
