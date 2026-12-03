import type { CSSProperties } from 'react'

/** 基于索引的确定性“随机”，保证每次渲染位置一致 */
function seeded(i: number): number {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}

/** 顶栏中间挂着的一串节日标志：[绳长 rem, 大小 rem]，整串不超过顶栏高度 */
const HANGERS: Array<[number, number]> = [
  [0.35, 1],
  [0.9, 1.25],
  [0.25, 1.1],
  [0.75, 1.3],
  [0.4, 1],
]

const FALLING_COUNT = 16

/**
 * 内页的节日装饰层：页面顶部一片节日色晕染（随页面滚走），开启动效时整屏飘落小标志
 * （固定在视口上，滚动时一直在）。图案都来自 CSS 变量 --festival-emblem，
 * 所以 21 套节日主题自动各不相同。两层都在 main 的内容后面，不挡点击。
 */
export function FestivalPageDecor({ effects }: { effects: boolean }) {
  return (
    <>
      <div
        aria-hidden
        data-festival-page-decor
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 overflow-hidden"
      >
        <div className="festival-page-wash absolute inset-0" />
      </div>
      {effects && <FestivalFall />}
    </>
  )
}

/** 整屏飘落的节日小标志 */
function FestivalFall() {
  return (
    <div
      aria-hidden
      data-festival-fall
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {Array.from({ length: FALLING_COUNT }, (_, i) => {
        const size = 0.7 + seeded(i) * 0.6
        const duration = 14 + seeded(i + 21) * 10
        const style: CSSProperties = {
          left: `${(seeded(i + 7) * 100).toFixed(1)}%`,
          width: `${size.toFixed(2)}rem`,
          height: `${size.toFixed(2)}rem`,
          // 太淡在深色皮肤上会发灰，保持在 0.5–0.85
          opacity: 0.5 + seeded(i + 3) * 0.35,
          rotate: `${Math.round(seeded(i + 5) * 60 - 30)}deg`,
          animationDuration: `${duration.toFixed(1)}s`,
          animationDelay: `-${(seeded(i + 13) * duration).toFixed(1)}s`,
        }
        return <span key={i} className="festival-emblem festival-particle absolute" style={style} />
      })}
    </div>
  )
}

/**
 * 顶栏正中挂着的一串节日标志。各页面右上角多是工具栏按钮，
 * 挂在顶栏中间的空白处，不会挡住任何内容。
 */
export function FestivalHangers() {
  return (
    <div
      aria-hidden
      data-festival-hangers
      className="pointer-events-none absolute inset-y-0 left-1/2 flex -translate-x-1/2 gap-5 sm:gap-7"
    >
      {HANGERS.map(([rope, size], i) => (
        <span
          key={i}
          // 手机上顶栏中间较窄，只挂中间三个
          className={`festival-swing flex-col items-center ${
            i === 0 || i === HANGERS.length - 1 ? 'hidden sm:flex' : 'flex'
          }`}
          style={{ animationDelay: `-${(i * 0.7).toFixed(1)}s` }}
        >
          <span className="festival-rope block w-px" style={{ height: `${rope}rem` }} />
          <span
            className="festival-emblem block"
            style={{ width: `${size}rem`, height: `${size}rem` }}
          />
        </span>
      ))}
    </div>
  )
}
