import type { ReactNode } from 'react'
import { Blossom, Scene, Snowflake } from './shapes'

/** 冒热气的碗（冬至） */
function Bowl({
  x,
  y,
  width,
  color,
  rim,
  children,
}: {
  x: number
  y: number
  width: number
  color: string
  rim: string
  children?: ReactNode
}) {
  const half = width / 2
  return (
    <g transform={`translate(${x} ${y})`}>
      <g stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7">
        <path d={`M${-half / 3} -26 q-8 -14 0 -26 q8 -12 0 -24`} />
        <path d={`M${half / 3} -22 q-8 -14 0 -26 q8 -12 0 -24`} />
      </g>
      {children}
      <path
        d={`M${-half} 0 H${half} Q${half - 6} ${half * 0.62} 0 ${half * 0.66} Q${-half + 6} ${half * 0.62} ${-half} 0 Z`}
        fill={color}
      />
      <path d={`M${-half} 0 H${half}`} stroke={rim} strokeWidth="5" strokeLinecap="round" />
      <rect x={-half / 4} y={half * 0.62} width={half / 2} height="8" rx="3" fill={color} />
    </g>
  )
}

/** 立冬：一盘热饺子 */
export function Lidong() {
  return (
    <Scene>
      <ellipse cx="226" cy="214" rx="100" ry="24" fill="#ffffff" stroke="#c8d4e2" strokeWidth="3" />
      {[
        [176, 196],
        [222, 190],
        [268, 198],
        [198, 218],
        [246, 220],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path
            d="M-24 6 Q-22 -18 0 -18 Q22 -18 24 6 Q0 14 -24 6 Z"
            fill="#fbf6ea"
            stroke="#e2d6bc"
            strokeWidth="2"
          />
          <path
            d="M-16 -8 q4 -4 8 0 q4 -4 8 0 q4 -4 8 0"
            stroke="#e2d6bc"
            strokeWidth="2"
            fill="none"
          />
        </g>
      ))}
      <g stroke="#7a8aa0" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5">
        <path d="M190 160 q-8 -14 0 -26 q8 -12 0 -24" />
        <path d="M250 158 q-8 -14 0 -26 q8 -12 0 -24" />
      </g>
      <ellipse cx="96" cy="222" rx="22" ry="10" fill="#3a3a4a" />
      <ellipse cx="96" cy="218" rx="16" ry="5" fill="#5a3a2a" />
    </Scene>
  )
}

/** 小雪：屋檐落雪，腌腊肉 */
export function Xiaoxue() {
  return (
    <Scene>
      <path d="M110 70 L340 70 L320 40 L130 40 Z" fill="#5a6474" />
      <path d="M116 40 Q220 26 330 40 L322 48 Q220 36 124 48 Z" fill="#ffffff" />
      <path d="M110 70 H340" stroke="#3a4250" strokeWidth="6" />
      <path d="M170 70 V100 M220 70 V96 M270 70 V104" stroke="#8a6a4a" strokeWidth="2" />
      {[
        [170, 100, 40],
        [220, 96, 50],
        [270, 104, 36],
      ].map(([x, y, h]) => (
        <rect key={x} x={x - 11} y={y} width="22" height={h} rx="6" fill="#a8432f" />
      ))}
      {[
        [170, 112],
        [220, 110],
        [270, 116],
      ].map(([x, y]) => (
        <path
          key={x}
          d={`M${x - 8} ${y} h16 M${x - 8} ${y + 14} h16`}
          stroke="#f0d0b0"
          strokeWidth="3"
        />
      ))}
      <Snowflake x={120} y={170} size={10} color="#9fb5d0" />
      <Snowflake x={300} y={200} size={8} color="#9fb5d0" />
      <Snowflake x={200} y={220} size={6} color="#9fb5d0" />
    </Scene>
  )
}

/** 大雪：千山覆雪，围炉 */
export function Daxue() {
  return (
    <Scene>
      <path d="M60 230 L150 100 L220 190 L270 130 L340 220 L340 260 L60 260 Z" fill="#4a6380" />
      <path d="M150 100 L128 132 L142 128 L150 140 L160 126 L172 130 Z" fill="#ffffff" />
      <path d="M270 130 L254 152 L266 150 L274 160 L282 148 L292 152 Z" fill="#ffffff" />
      {[
        [110, 236],
        [190, 226],
        [300, 238],
      ].map(([x, y]) => (
        <g key={x}>
          <path
            d={`M${x} ${y - 70} L${x + 22} ${y - 30} L${x - 22} ${y - 30} Z M${x} ${y - 50} L${x + 28} ${y} L${x - 28} ${y} Z`}
            fill="#2f5a46"
          />
          <path
            d={`M${x} ${y - 70} L${x + 10} ${y - 52} L${x - 10} ${y - 52} Z M${x - 20} ${y - 14} q20 -10 40 0`}
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="3"
          />
        </g>
      ))}
      <path d="M0 250 Q170 226 340 250 L340 260 L0 260 Z" fill="#ffffff" />
      <Snowflake x={260} y={50} size={16} color="#ffffff" />
      <Snowflake x={310} y={86} size={10} color="#ffffff" />
    </Scene>
  )
}

/** 冬至：一碗汤圆，挂九九消寒图 */
export function Dongzhi() {
  return (
    <Scene>
      <g transform="translate(262 20)">
        <rect x="-34" y="0" width="68" height="96" rx="4" fill="#f6efe6" />
        <rect x="-34" y="0" width="68" height="8" fill="#a8432f" />
        <path
          d="M-10 86 Q-4 56 6 40 Q14 26 26 20 M6 40 Q-12 30 -22 18"
          stroke="#3a2a22"
          strokeWidth="3"
          fill="none"
        />
        {[
          [26, 20],
          [-22, 18],
          [4, 44],
          [-14, 70],
        ].map(([x, y], i) => (
          <Blossom
            key={`${x}-${y}`}
            x={x}
            y={y}
            r={4}
            color={i < 2 ? '#d6453a' : '#ffffff'}
            center={i < 2 ? '#f4c542' : '#d6453a'}
          />
        ))}
      </g>
      <Bowl x={170} y={186} width={130} color="#2f6a9a" rim="#f2b35a">
        <ellipse cx="0" cy="0" rx="62" ry="12" fill="#f0e4d0" />
        {[
          [-34, -4],
          [-6, -10],
          [24, -6],
          [-18, 4],
          [12, 4],
          [40, 2],
        ].map(([cx, cy], i) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="13"
            fill={i === 2 ? '#f6c6d0' : '#ffffff'}
            stroke="#e8dccb"
            strokeWidth="1.5"
          />
        ))}
      </Bowl>
      <path
        d="M128 250 L150 236 M212 250 L190 236"
        stroke="#8a6a4a"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Scene>
  )
}

/** 小寒：冰凌垂檐，喜鹊筑巢，吃冰糖葫芦 */
export function Xiaohan() {
  return (
    <Scene>
      <rect x="100" y="0" width="240" height="14" fill="#c8dce8" />
      {[120, 146, 172, 204, 236, 262, 294, 322].map((x, i) => (
        <path
          key={x}
          d={`M${x - 8} 14 L${x + 8} 14 L${x} ${48 + (i % 3) * 22} Z`}
          fill="#dff0fa"
          stroke="#9cc4dc"
          strokeWidth="1.5"
        />
      ))}
      <path d="M90 130 Q150 110 200 128" stroke="#5a3a2a" strokeWidth="4" fill="none" />
      <g transform="translate(150 108)">
        <ellipse cx="0" cy="0" rx="18" ry="11" fill="#1f2a36" />
        <ellipse cx="4" cy="4" rx="10" ry="6" fill="#ffffff" />
        <circle cx="-14" cy="-6" r="7" fill="#1f2a36" />
        <path d="M-21 -6 l-6 2 l6 2 Z" fill="#1f2a36" />
        <path d="M16 0 L44 -10 L44 -4 Z" fill="#2f4a6a" />
      </g>
      {/* 冰糖葫芦 */}
      {[
        [240, 100],
        [290, 116],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${x > 260 ? 10 : -6})`}>
          <path d="M0 0 V130" stroke="#c8a06a" strokeWidth="3" />
          {[0, 1, 2, 3, 4].map(i => (
            <g key={i}>
              <circle cx="0" cy={10 + i * 21} r="11" fill="#d6262a" />
              <ellipse cx="-4" cy={6 + i * 21} rx="4" ry="3" fill="#ffffff" opacity="0.6" />
            </g>
          ))}
        </g>
      ))}
    </Scene>
  )
}

const PLUM_BLOSSOMS: Array<[number, number]> = [
  [282, 68],
  [244, 64],
  [212, 98],
  [172, 98],
  [138, 128],
  [262, 120],
]

/** 大寒：雪中红梅，贴窗花迎年 */
export function Dahan() {
  return (
    <Scene>
      <ellipse cx="220" cy="252" rx="140" ry="18" fill="#ffffff" opacity="0.9" />
      <path
        d="M340 50 L284 72 L250 62 L210 100 L172 96 L130 132 M262 120 L250 62 M210 100 L230 150"
        stroke="#3a2a22"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M340 46 L284 68 M250 58 L212 96 M172 92 L132 128"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.9"
      />
      {PLUM_BLOSSOMS.map(([x, y]) => (
        <Blossom key={`${x}-${y}`} x={x} y={y} color="#d6453a" />
      ))}
      {/* 窗花：贴窗迎年 */}
      <g transform="translate(92 76)">
        <circle r="46" fill="#d6453a" />
        <circle r="38" fill="none" stroke="#22344b" strokeWidth="3" strokeDasharray="4 6" />
        {[0, 72, 144, 216, 288].map(angle => (
          <ellipse
            key={angle}
            cx="0"
            cy="-16"
            rx="7"
            ry="12"
            fill="#22344b"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="6" fill="#22344b" />
      </g>
    </Scene>
  )
}
