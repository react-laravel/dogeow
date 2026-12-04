import { parseCssColor } from './colors'

/**
 * 可视化配色：基于主题色 `--primary` 生成，节日皮肤 / 自定义主题切换后自动跟随。
 * 全屏播放器背景固定为黑色，因此会把过暗或过灰的主题色提亮，保证在黑底上可见。
 */
export interface VisualizerPalette {
  hue: number
  saturation: number
  lightness: number
}

const FALLBACK_PALETTE: VisualizerPalette = { hue: 35, saturation: 97, lightness: 58 }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function rgbToHsl(r: number, g: number, b: number): VisualizerPalette {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const lightness = (max + min) / 2
  const delta = max - min

  if (delta === 0) {
    return { hue: 0, saturation: 0, lightness: Math.round(lightness * 100) }
  }

  const saturation = delta / (1 - Math.abs(2 * lightness - 1))
  let hue: number
  if (max === rn) {
    hue = ((gn - bn) / delta) % 6
  } else if (max === gn) {
    hue = (bn - rn) / delta + 2
  } else {
    hue = (rn - gn) / delta + 4
  }

  return {
    hue: Math.round((hue * 60 + 360) % 360),
    saturation: Math.round(saturation * 100),
    lightness: Math.round(lightness * 100),
  }
}

/** 把任意 CSS 颜色转成适合黑色背景的可视化配色 */
export function createPalette(cssColor: string): VisualizerPalette {
  const rgb = parseCssColor(cssColor)
  if (!rgb) return FALLBACK_PALETTE

  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
  return {
    hue: hsl.hue,
    // 近乎无彩的主题色（黑白主题）仍给一点饱和度，避免整屏发灰
    saturation: clamp(hsl.saturation, 45, 100),
    lightness: clamp(hsl.lightness, 52, 72),
  }
}

/**
 * 从配色生成具体颜色
 * @param hueShift 色相偏移（度），用于制造同色系的渐变
 * @param lightnessShift 亮度偏移（百分点）
 */
export function paletteColor(
  palette: VisualizerPalette,
  alpha = 1,
  hueShift = 0,
  lightnessShift = 0
): string {
  const hue = (((palette.hue + hueShift) % 360) + 360) % 360
  const lightness = clamp(palette.lightness + lightnessShift, 0, 100)
  return `hsla(${hue.toFixed(1)}, ${palette.saturation}%, ${lightness}%, ${clamp(alpha, 0, 1).toFixed(3)})`
}
