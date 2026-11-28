'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { dayKey } from '@/lib/festival/bootScript'
import type { FestivalSkin } from '@/lib/festival/festivals'
import type { FestivalParticleKind } from '@/lib/festival/solarTermLooks'

/** 记录最近一次放过惊喜的「日期:皮肤」，同一天同一皮肤只放一次 */
export const FESTIVAL_SURPRISE_KEY = 'festival-surprise-seen'
const PIECES = 40
const DURATION_MS = 6500

type BurstKind = 'snow' | 'petals' | 'leaves' | 'confetti'

const SNOWY = ['christmas', 'term-winter', 'laba', 'xiaonian']
const ROMANTIC = ['valentine', 'qixi', 'mother']

function burstKind(skin: FestivalSkin): BurstKind {
  if (SNOWY.includes(skin.theme)) return 'snow'
  if (ROMANTIC.includes(skin.theme)) return 'petals'
  const kind: FestivalParticleKind | undefined = skin.particles?.kind
  if (kind === 'snow' || kind === 'petals' || kind === 'leaves') return kind
  return 'confetti'
}

const COLORS: Record<BurstKind, string[]> = {
  snow: ['#ffffff', '#e3eef8', '#cfe0f0'],
  petals: ['#f7b7c6', '#f28aa6', '#ffffff'],
  leaves: ['#e2a93a', '#d9822b', '#c2621c'],
  confetti: ['#ff6b6b', '#ffd23f', '#4cc9a0', '#2f86d6', '#9b6be0'],
}

function seeded(i: number): number {
  const x = Math.sin(i * 91.7 + 17.3) * 43758.5453
  return x - Math.floor(x)
}

function pieceStyle(kind: BurstKind, i: number): CSSProperties {
  const colors = COLORS[kind]
  const size = 6 + seeded(i + 3) * 8
  const shape: CSSProperties =
    kind === 'snow'
      ? {
          width: size,
          height: size,
          borderRadius: '50%',
          boxShadow: '0 0 2px rgb(60 90 130 / 0.35)',
        }
      : kind === 'confetti'
        ? { width: size * 0.6, height: size * 1.3, borderRadius: 2 }
        : {
            width: size * 1.2,
            height: size * 0.9,
            borderRadius: kind === 'leaves' ? '0 70% 0 70%' : '60% 0 60% 0',
          }
  return {
    ...shape,
    left: `${(seeded(i) * 100).toFixed(1)}%`,
    top: 0,
    background: colors[i % colors.length],
    animationDuration: `${(3 + seeded(i + 7) * 2.5).toFixed(2)}s`,
    animationDelay: `${(seeded(i + 11) * 1.2).toFixed(2)}s`,
  }
}

interface FestivalSurpriseProps {
  skin: FestivalSkin
  today: Date | null
  effects: boolean
}

/** 节日或节气当天第一次打开网站时，全屏飘落一阵彩纸、花瓣或雪花，之后当天不再出现 */
export function FestivalSurprise({ skin, today, effects }: FestivalSurpriseProps) {
  const [visible, setVisible] = useState(false)
  const todayKey = today ? dayKey(today) : null
  const skinId = skin.id

  useEffect(() => {
    if (!todayKey || skinId === 'default' || !effects) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (document.body.dataset.festivalPaused !== undefined) return

    const seenKey = `${todayKey}:${skinId}`
    try {
      if (localStorage.getItem(FESTIVAL_SURPRISE_KEY) === seenKey) return
      localStorage.setItem(FESTIVAL_SURPRISE_KEY, seenKey)
    } catch {
      // 无法记录时宁可不放，免得每次刷新都飘一次
      return
    }

    const show = window.setTimeout(() => setVisible(true), 0)
    const hide = window.setTimeout(() => setVisible(false), DURATION_MS)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [todayKey, skinId, effects])

  if (!visible) return null
  const kind = burstKind(skin)

  return (
    <div
      aria-hidden
      data-testid="festival-surprise"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {Array.from({ length: PIECES }, (_, i) => (
        <span key={i} className="festival-burst-piece absolute block" style={pieceStyle(kind, i)} />
      ))}
    </div>
  )
}
