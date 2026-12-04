/** 旧版可视化按 32 个频段设计（原 fftSize = 64），高分辨率数据需先压缩 */
export const LEGACY_BIN_COUNT = 32

/** 把频谱数据按区间平均压缩到 target 的长度 */
export function downsampleBins(source: ArrayLike<number>, target: Uint8Array): Uint8Array {
  const sourceLength = source.length
  const targetLength = target.length
  if (sourceLength === 0 || targetLength === 0) return target

  const ratio = sourceLength / targetLength
  for (let i = 0; i < targetLength; i++) {
    const start = Math.floor(i * ratio)
    const end = Math.max(start + 1, Math.floor((i + 1) * ratio))
    let total = 0
    for (let j = start; j < end; j++) {
      total += source[j]
    }
    target[i] = Math.round(total / (end - start))
  }

  return target
}

/**
 * 计算频谱某个区间的平均能量（0–1）
 * @param startRatio 区间起点占总频段的比例
 * @param endRatio 区间终点占总频段的比例
 */
export function getBandEnergy(data: ArrayLike<number>, startRatio: number, endRatio: number) {
  const length = data.length
  if (length === 0) return 0

  const start = Math.max(0, Math.floor(startRatio * length))
  const end = Math.min(length, Math.max(start + 1, Math.ceil(endRatio * length)))
  let total = 0
  for (let i = start; i < end; i++) {
    total += data[i]
  }

  return total / (end - start) / 255
}

/**
 * 把显示用的第 index 个频段（共 count 个）映射到频谱下标。
 * 使用近似对数的幂曲线：低频占更多空间，高频不会挤满整屏空白柱子；
 * 同时保证前几个柱子各自对应不同频段，不出现成对相同的柱子。
 * 只取前 maxRatio 的频谱，因为音乐在最高频段几乎没有能量。
 */
export function logBinIndex(index: number, count: number, binCount: number, maxRatio = 0.72) {
  if (count <= 1 || binCount <= 1) return 0
  const maxBin = Math.max(1, Math.floor(binCount * maxRatio) - 1)
  const t = index / (count - 1)
  return Math.min(maxBin, Math.max(index, Math.round(maxBin * Math.pow(t, 1.7))))
}

/** 带不对称上升/回落速度的平滑 */
export function smoothTowards(previous: number, next: number, rise = 0.5, fall = 0.12) {
  return next > previous ? previous + (next - previous) * rise : previous + (next - previous) * fall
}
