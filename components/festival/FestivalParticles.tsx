import type { CSSProperties } from 'react'
import type { FestivalSkinId } from '@/lib/festival/festivals'
import { HEART_PATH } from './FestivalOrnament'

/** 基于索引的确定性“随机”，保证每次渲染位置一致 */
function seeded(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function pct(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

/** 飘落动画参数：时长 7–15s，负延迟让元素一开始就散布在各处 */
function fall(i: number): CSSProperties {
  const duration = 7 + seeded(i + 41) * 8
  return {
    animationDuration: `${duration.toFixed(1)}s`,
    animationDelay: `-${(seeded(i + 83) * duration).toFixed(1)}s`,
  }
}

const CONFETTI_COLORS = ['#d9a21b', '#ffffff', '#f28aa6', '#7fb5ff']
const BAT_SPOTS: Array<[number, number, number]> = [
  [58, 14, 46],
  [70, 34, 30],
  [48, 40, 24],
  [84, 8, 34],
  [40, 18, 20],
]
const BAT_PATH =
  'M32 10c-2 0-3-3-3-5l-2 3c-6-6-16-5-25 2 6 0 9 3 10 7 3-3 7-3 9 0 2-2 5-3 7-1 1 2 3 4 4 4s3-2 4-4c2-2 5-1 7 1 2-3 6-3 9 0 1-4 4-7 10-7-9-7-19-8-25-2l-2-3c0 2-1 5-3 5z'

function Dots({ count, render }: { count: number; render: (i: number) => CSSProperties }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="festival-particle absolute block" style={render(i)} />
      ))}
    </>
  )
}

/** 静态星点（中秋、万圣节的夜空） */
function Stars() {
  return (
    <>
      {Array.from({ length: 26 }, (_, i) => {
        const size = 1.5 + seeded(i + 40) * 2
        return (
          <span
            key={i}
            className="absolute block rounded-full bg-[#fff7dd]"
            style={{
              left: pct(seeded(i + 31)),
              top: pct(seeded(i + 71) * 0.7),
              width: size,
              height: size,
              opacity: 0.35 + seeded(i + 9) * 0.6,
            }}
          />
        )
      })}
    </>
  )
}

/**
 * 横幅里的飘落元素。effects 关闭时只保留静态星空；
 * 系统开启“减少动态效果”时由 CSS 停掉动画。
 */
export function FestivalParticles({ skin, effects }: { skin: FestivalSkinId; effects: boolean }) {
  const night = skin === 'midautumn' || skin === 'halloween'

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {night && <Stars />}
      {effects && skin === 'christmas' && (
        <Dots
          count={48}
          render={i => {
            const size = 2 + seeded(i) * 5
            return {
              left: pct(seeded(i + 7)),
              top: pct(seeded(i + 99)),
              width: size,
              height: size,
              borderRadius: '50%',
              background: '#ffffff',
              opacity: 0.45 + seeded(i + 3) * 0.55,
              ...fall(i),
            }
          }}
        />
      )}
      {effects && skin === 'newyear' && (
        <Dots
          count={36}
          render={i => ({
            left: pct(seeded(i + 11)),
            top: pct(seeded(i + 51)),
            width: 5,
            height: 11,
            borderRadius: 1,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            rotate: `${Math.round(seeded(i + 5) * 180)}deg`,
            opacity: 0.85,
            ...fall(i),
          })}
        />
      )}
      {effects && skin === 'spring' && (
        <Dots
          count={22}
          render={i => ({
            left: pct(seeded(i + 21)),
            top: pct(seeded(i + 61)),
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#ffd98a',
            opacity: 0.35 + seeded(i + 2) * 0.5,
            ...fall(i),
          })}
        />
      )}
      {effects &&
        skin === 'valentine' &&
        Array.from({ length: 14 }, (_, i) => {
          const size = Math.round(10 + seeded(i + 13) * 14)
          return (
            <svg
              key={i}
              viewBox="0 0 24 24"
              className="festival-particle absolute"
              style={{
                left: pct(seeded(i + 17) * 0.62),
                top: pct(seeded(i + 57) * 0.88),
                width: size,
                height: size,
                rotate: `${Math.round(seeded(i + 23) * 40 - 20)}deg`,
                opacity: 0.3 + seeded(i + 4) * 0.45,
                ...fall(i),
              }}
            >
              <path d={HEART_PATH} fill={i % 2 ? '#d6336c' : '#ff9db5'} />
            </svg>
          )
        })}
      {effects &&
        skin === 'halloween' &&
        BAT_SPOTS.map(([left, top, width]) => (
          <svg
            key={`${left}-${top}`}
            viewBox="0 0 64 32"
            className="festival-bat absolute"
            style={{ left: `${left}%`, top: `${top}%`, width, height: width / 2 }}
          >
            <path d={BAT_PATH} fill="#0d0912" />
          </svg>
        ))}
    </div>
  )
}
