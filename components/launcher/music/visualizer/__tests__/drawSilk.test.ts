import { describe, expect, it, vi } from 'vitest'
import { drawSilk, type RainDrop } from '../drawAmbient'

function createContext() {
  return {
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    setLineDash: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
  } as unknown as CanvasRenderingContext2D
}

describe('drawSilk', () => {
  it('keeps raining during quiet passages', () => {
    const ctx = createContext()
    const drops = { current: [] as RainDrop[] }
    // 平均音量约 0.2，低于旧实现开始生成雨滴所需的 1/3
    const quiet = new Uint8Array(32).fill(50)

    for (let frame = 0; frame < 60; frame++) {
      drawSilk(ctx, quiet, 400, 300, drops, null, 1 / 60)
    }

    expect(drops.current.length).toBeGreaterThan(0)
  })
})
