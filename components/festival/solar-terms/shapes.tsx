import { createContext, useContext, type ReactNode } from 'react'

/** 夜里画节气时，太阳换成月亮 */
export const SceneNightContext = createContext(false)

/** 节气装饰的公共画布与基础图形，统一画在 340×260 的盒子里 */
export function Scene({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 340 260" className="absolute inset-0 size-full">
      {children}
    </svg>
  )
}

const CLOUD_PATH =
  'M0 30 C0 18 12 10 24 14 C28 2 48 -2 58 10 C70 4 86 12 84 26 C94 28 96 40 86 42 L4 42 C-4 42 -4 30 0 30 Z'

export function Cloud({
  x,
  y,
  scale = 1,
  fill,
  opacity = 1,
}: {
  x: number
  y: number
  scale?: number
  fill: string
  opacity?: number
}) {
  return (
    <path
      d={CLOUD_PATH}
      fill={fill}
      opacity={opacity}
      transform={`translate(${x} ${y}) scale(${scale})`}
    />
  )
}

/** 静态的斜雨丝 */
export function RainLines({
  x,
  y,
  width,
  height,
  color,
  count,
}: {
  x: number
  y: number
  width: number
  height: number
  color: string
  count: number
}) {
  return (
    <g stroke={color} strokeWidth="2" strokeLinecap="round">
      {Array.from({ length: count }, (_, i) => {
        const px = x + ((i * 37) % width)
        const py = y + ((i * 53) % height)
        return <line key={i} x1={px} y1={py} x2={px - 4} y2={py + 14} />
      })}
    </g>
  )
}

/** 五瓣花 */
export function Blossom({
  x,
  y,
  r = 6,
  color,
  center = '#f4c542',
}: {
  x: number
  y: number
  r?: number
  color: string
  center?: string
}) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map(angle => (
        <circle
          key={angle}
          cx={x + Math.cos((angle * Math.PI) / 180) * r}
          cy={y + Math.sin((angle * Math.PI) / 180) * r}
          r={r}
          fill={color}
        />
      ))}
      <circle cx={x} cy={y} r={r / 2} fill={center} />
    </g>
  )
}

export function Snowflake({
  x,
  y,
  size,
  color,
}: {
  x: number
  y: number
  size: number
  color: string
}) {
  return (
    <g stroke={color} strokeWidth={size / 8} strokeLinecap="round">
      {[0, 60, 120].map(angle => (
        <line
          key={angle}
          x1={x - size}
          y1={y}
          x2={x + size}
          y2={y}
          transform={`rotate(${angle} ${x} ${y})`}
        />
      ))}
    </g>
  )
}

/** 远处的飞鸟 */
export function Bird({
  x,
  y,
  size = 12,
  color,
}: {
  x: number
  y: number
  size?: number
  color: string
}) {
  return (
    <path
      d={`M${x - size} ${y} q${size / 2} ${-size / 2} ${size} 0 q${size / 2} ${-size / 2} ${size} 0`}
      stroke={color}
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
    />
  )
}

export function Sun({
  cx,
  cy,
  r,
  color,
  rays,
}: {
  cx: number
  cy: number
  r: number
  color: string
  /** 光芒颜色，不传则不画光芒 */
  rays?: string
}) {
  const night = useContext(SceneNightContext)
  if (night) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={r * 0.8} fill="#f6efc0" />
        <circle cx={cx - r * 0.25} cy={cy - r * 0.15} r={r * 0.14} fill="#e2d6a0" />
        <circle cx={cx + r * 0.2} cy={cy + r * 0.25} r={r * 0.1} fill="#e2d6a0" />
      </g>
    )
  }

  return (
    <g>
      {rays && (
        <g stroke={rays} strokeWidth="5" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => (
            <line
              key={i}
              x1={cx}
              y1={cy - r - 10}
              x2={cx}
              y2={cy - r - 28}
              transform={`rotate(${i * 30} ${cx} ${cy})`}
            />
          ))}
        </g>
      )}
      <circle cx={cx} cy={cy} r={r} fill={color} />
    </g>
  )
}
