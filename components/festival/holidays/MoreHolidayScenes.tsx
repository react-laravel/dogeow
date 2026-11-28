import { Blossom, Scene } from '../solar-terms/shapes'

/** 宫灯：六角灯身、上下灯帽、流苏和灯谜纸条 */
function PalaceLantern({
  x,
  y,
  color,
  riddle,
}: {
  x: number
  y: number
  color: string
  riddle?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -30 V0" stroke="#e8c070" strokeWidth="2" />
      <rect x="-18" y="0" width="36" height="8" rx="2" fill="#e8b23a" />
      <path d="M-18 8 L-28 26 L-28 58 L-18 76 L18 76 L28 58 L28 26 L18 8 Z" fill={color} />
      <path d="M-10 8 V76 M10 8 V76" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
      <rect x="-18" y="76" width="36" height="8" rx="2" fill="#e8b23a" />
      <path d="M-6 84 V104 M0 84 V108 M6 84 V104" stroke="#e8b23a" strokeWidth="2" />
      {riddle && (
        <g transform="translate(14 88) rotate(8)">
          <rect width="16" height="34" rx="2" fill="#fff3dc" />
          <path d="M4 6 H12 M4 12 H12 M4 18 H10" stroke="#c2401c" strokeWidth="1.5" />
        </g>
      )}
    </g>
  )
}

/** 元宵：挂满宫灯，猜灯谜 */
export function LanternFestival() {
  return (
    <Scene>
      <circle cx="70" cy="60" r="30" fill="#fff1c8" opacity="0.9" />
      <path d="M100 20 Q220 44 340 18" stroke="#e8c070" strokeWidth="2" fill="none" />
      <PalaceLantern x={150} y={60} color="#e8343b" riddle />
      <PalaceLantern x={220} y={74} color="#f29a2e" />
      <PalaceLantern x={292} y={58} color="#c2456e" riddle />
    </Scene>
  )
}

const BRIDGE_BIRDS = Array.from({ length: 9 }, (_, i) => {
  const t = i / 8
  return { x: 110 + t * 200, y: 170 - Math.sin(t * Math.PI) * 90 }
})

/** 七夕：银河与鹊桥 */
export function Qixi() {
  return (
    <Scene>
      <path d="M60 260 Q180 120 340 20 L340 90 Q220 170 120 260 Z" fill="#ffffff" opacity="0.08" />
      <path
        d="M90 260 Q200 140 340 50"
        stroke="#ffffff"
        strokeOpacity="0.12"
        strokeWidth="18"
        fill="none"
      />
      {BRIDGE_BIRDS.map(({ x, y }, i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) rotate(${i < 4 ? -18 : i > 4 ? 18 : 0}) scale(1.4)`}
        >
          <path d="M-4 -2 L-20 -14 L-2 -6 Z M4 -2 L20 -14 L2 -6 Z" fill="#9aa6d8" />
          <ellipse cx="0" cy="0" rx="10" ry="5" fill="#f3eefc" />
          <circle cx="-9" cy="-2" r="3.5" fill="#f3eefc" />
          <path d="M8 0 L16 3 L8 3 Z" fill="#9aa6d8" />
        </g>
      ))}
      <circle cx="96" cy="182" r="6" fill="#ffffff" />
      <circle cx="96" cy="182" r="14" fill="#ffffff" opacity="0.18" />
      <circle cx="324" cy="182" r="6" fill="#ffd6ea" />
      <circle cx="324" cy="182" r="14" fill="#ffd6ea" opacity="0.2" />
    </Scene>
  )
}

/** 重阳：登高、亭子、重阳糕和茱萸 */
export function Chongyang() {
  return (
    <Scene>
      <path d="M120 250 L230 70 L340 250 Z" fill="#c9a77a" opacity="0.55" />
      <path
        d="M180 250 Q220 200 210 160 Q200 120 230 90"
        stroke="#ffffff"
        strokeWidth="3"
        strokeDasharray="6 6"
        fill="none"
      />
      <g transform="translate(230 44)">
        <path d="M-26 22 L0 6 L26 22 Z" fill="#a8432f" />
        <rect x="-18" y="22" width="4" height="22" fill="#6b4a2a" />
        <rect x="14" y="22" width="4" height="22" fill="#6b4a2a" />
        <rect x="-22" y="44" width="44" height="4" fill="#6b4a2a" />
      </g>
      <g transform="translate(96 208)">
        {['#f6e3c4', '#e8b25a', '#f6e3c4', '#c98a32'].map((color, i) => (
          <rect
            key={i}
            x={-38 + i * 3}
            y={-i * 12}
            width={76 - i * 6}
            height="12"
            rx="3"
            fill={color}
          />
        ))}
        <circle cx="0" cy="-44" r="5" fill="#d6453a" />
      </g>
      <path d="M290 170 L310 120" stroke="#5a7a3a" strokeWidth="3" />
      {[
        [306, 124],
        [300, 132],
        [312, 134],
        [296, 142],
        [308, 144],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="#d6453a" />
      ))}
    </Scene>
  )
}

/** 腊八：一碗腊八粥，一罐腊八蒜 */
export function Laba() {
  return (
    <Scene>
      <g stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.8">
        <path d="M180 130 q-8 -14 0 -26 q8 -12 0 -24" />
        <path d="M220 126 q-8 -14 0 -26 q8 -12 0 -24" />
      </g>
      <g transform="translate(200 176)">
        <ellipse cx="0" cy="0" rx="72" ry="14" fill="#9a4a3a" />
        {[
          [-44, -2, '#f6efe6'],
          [-24, -6, '#e2b33c'],
          [-4, -2, '#6a2a2a'],
          [16, -6, '#f6efe6'],
          [36, -2, '#c2401c'],
          [-14, 4, '#e2b33c'],
          [8, 4, '#3a2a22'],
          [50, 2, '#e2b33c'],
        ].map(([cx, cy, fill]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx as number}
            cy={cy as number}
            r="6"
            fill={fill as string}
          />
        ))}
        <path
          d="M-74 0 H74 Q66 50 0 52 Q-66 50 -74 0 Z"
          fill="#f6efe6"
          stroke="#a8432f"
          strokeWidth="3"
        />
        <path d="M-60 16 H60" stroke="#a8432f" strokeWidth="3" />
      </g>
      <g transform="translate(70 150)">
        <rect
          x="-26"
          y="0"
          width="52"
          height="76"
          rx="12"
          fill="#e8f2e8"
          fillOpacity="0.85"
          stroke="#9cc4a8"
          strokeWidth="2"
        />
        <rect x="-20" y="-10" width="40" height="12" rx="3" fill="#a8432f" />
        {[
          [-10, 30],
          [8, 26],
          [-4, 48],
          [12, 50],
          [-12, 62],
        ].map(([cx, cy]) => (
          <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="8" ry="10" fill="#7fbf8a" />
        ))}
      </g>
    </Scene>
  )
}

/** 小年：灶台、糖瓜与扫尘的扫帚 */
export function Xiaonian() {
  return (
    <Scene>
      <g transform="translate(220 120)">
        <rect x="-70" y="30" width="140" height="100" fill="#d9a27a" />
        <path
          d="M-70 50 H70 M-70 74 H70 M-70 98 H70 M-30 30 V50 M30 30 V50 M0 50 V74 M-40 74 V98 M40 74 V98"
          stroke="#b07a52"
          strokeWidth="2"
        />
        <rect x="-80" y="22" width="160" height="12" rx="3" fill="#6b3a22" />
        <ellipse cx="0" cy="20" rx="44" ry="10" fill="#3a3a44" />
        <path d="M-44 20 Q0 -20 44 20" fill="#4a4a56" />
        <rect x="-18" y="-60" width="36" height="58" rx="2" fill="#d6453a" />
        <text
          x="0"
          y="-22"
          textAnchor="middle"
          fontSize="22"
          fill="#ffd98a"
          fontFamily="'Long Cang', serif"
        >
          灶
        </text>
      </g>
      <g transform="translate(90 220)">
        <ellipse cx="0" cy="8" rx="46" ry="10" fill="#ffffff" opacity="0.9" />
        {[-22, 0, 22].map(dx => (
          <circle key={dx} cx={dx} cy={-4} r="13" fill="#f2d27a" stroke="#d9a83a" strokeWidth="2" />
        ))}
      </g>
      <g transform="translate(318 230) rotate(-14)">
        <path d="M0 0 V-130" stroke="#8a6a3a" strokeWidth="5" />
        <path d="M-18 0 L18 0 L24 30 L-24 30 Z" fill="#d9b56a" />
        <path d="M-12 4 L-16 28 M0 4 V30 M12 4 L16 28" stroke="#a8823a" strokeWidth="2" />
      </g>
    </Scene>
  )
}

/** 儿童节：气球和纸风车 */
export function ChildrensDay() {
  const balloons: Array<[number, number, string]> = [
    [190, 70, '#ff6b6b'],
    [240, 50, '#ffd23f'],
    [290, 80, '#4cc9a0'],
  ]
  return (
    <Scene>
      {balloons.map(([cx, cy, color]) => (
        <g key={cx}>
          <path
            d={`M${cx} ${cy + 38} Q${cx - 10} ${cy + 90} ${cx + 4} 250`}
            stroke="#6a7a8a"
            strokeWidth="1.5"
            fill="none"
          />
          <ellipse cx={cx} cy={cy} rx="30" ry="36" fill={color} />
          <ellipse cx={cx - 10} cy={cy - 12} rx="7" ry="11" fill="#ffffff" opacity="0.45" />
          <path
            d={`M${cx - 5} ${cy + 36} L${cx + 5} ${cy + 36} L${cx} ${cy + 44} Z`}
            fill={color}
          />
        </g>
      ))}
      <g transform="translate(96 150)">
        <path d="M0 0 V100" stroke="#8a6a3a" strokeWidth="4" />
        {[
          ['#2f86d6', 0],
          ['#ff6b6b', 90],
          ['#ffd23f', 180],
          ['#4cc9a0', 270],
        ].map(([color, angle]) => (
          <path
            key={angle}
            d="M0 0 L0 -34 L24 -10 Z"
            fill={color as string}
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="4" fill="#ffffff" />
      </g>
    </Scene>
  )
}

function Firework({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g stroke={color} strokeWidth="3" strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1={x}
          y1={y - r * 0.35}
          x2={x}
          y2={y - r}
          transform={`rotate(${i * 30} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r="3" fill={color} stroke="none" />
    </g>
  )
}

const SKYLINE =
  'M100 260 V200 H130 V170 H150 V200 H170 V150 H190 V130 H200 V150 H220 V190 H245 V160 H270 V200 H290 V176 H315 V210 H340 V260 Z'

/** 国庆：城市夜景与烟花 */
export function NationalDay() {
  return (
    <Scene>
      <Firework x={170} y={70} r={42} color="#ffd700" />
      <Firework x={260} y={50} r={34} color="#ffffff" />
      <Firework x={310} y={110} r={26} color="#ffb347" />
      <path d={SKYLINE} fill="#8c0a20" />
      {[
        [140, 184],
        [180, 166],
        [196, 146],
        [232, 202],
        [256, 176],
        [300, 192],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="6" height="8" fill="#ffd98a" />
      ))}
    </Scene>
  )
}

function Carnation({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => (
        <circle
          key={i}
          cx={x + Math.cos((i * 36 * Math.PI) / 180) * 12}
          cy={y + Math.sin((i * 36 * Math.PI) / 180) * 8}
          r="10"
          fill={color}
          stroke="#ffffff"
          strokeOpacity="0.5"
        />
      ))}
      <circle cx={x} cy={y} r="10" fill={color} />
    </g>
  )
}

/** 母亲节：一束康乃馨和贺卡 */
export function MothersDay() {
  return (
    <Scene>
      <g stroke="#5e9b4a" strokeWidth="3">
        <path d="M230 230 L200 100 M230 230 L240 86 M230 230 L282 110" />
      </g>
      <Carnation x={200} y={96} color="#f28aa6" />
      <Carnation x={240} y={80} color="#e8729a" />
      <Carnation x={284} y={104} color="#f7b7c6" />
      <path
        d="M190 170 L270 170 L246 250 L214 250 Z"
        fill="#fff4e0"
        stroke="#e8c9a0"
        strokeWidth="2"
      />
      <path d="M206 196 Q230 210 254 196" stroke="#d4537e" strokeWidth="3" fill="none" />
      <g transform="translate(80 190) rotate(-10)">
        <rect
          x="-36"
          y="-26"
          width="72"
          height="52"
          rx="4"
          fill="#ffffff"
          stroke="#f2c6d4"
          strokeWidth="2"
        />
        <path d="M0 10 C-14 0 -12 -14 0 -8 C12 -14 14 0 0 10 Z" fill="#d4537e" />
      </g>
    </Scene>
  )
}

/** 父亲节：领带、热茶与眼镜 */
export function FathersDay() {
  return (
    <Scene>
      <g transform="translate(250 30)">
        <path d="M-16 0 H16 L10 18 H-10 Z" fill="#1f3a5a" />
        <path d="M-10 18 H10 L22 150 L0 180 L-22 150 Z" fill="#2f5a8a" />
        <path d="M-12 50 L14 30 M-16 90 L18 64 M-20 130 L20 100" stroke="#c9a227" strokeWidth="4" />
      </g>
      <g transform="translate(120 170)">
        <g stroke="#9fb3c8" strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M-10 -12 q-8 -12 0 -22 q8 -10 0 -20" />
          <path d="M10 -14 q-8 -12 0 -22 q8 -10 0 -20" />
        </g>
        <path
          d="M-34 0 H34 V54 Q34 70 18 70 H-18 Q-34 70 -34 54 Z"
          fill="#f6efe6"
          stroke="#c8d4e2"
          strokeWidth="2"
        />
        <path d="M34 14 Q56 14 56 32 Q56 50 34 48" stroke="#c8d4e2" strokeWidth="6" fill="none" />
        <ellipse cx="0" cy="2" rx="32" ry="6" fill="#a8743a" />
      </g>
      <g
        transform="translate(200 236)"
        stroke="#3a3a44"
        strokeWidth="3"
        fill="#dfe8f2"
        fillOpacity="0.6"
      >
        <circle cx="-24" cy="0" r="16" />
        <circle cx="24" cy="0" r="16" />
        <path d="M-8 -2 Q0 -8 8 -2" fill="none" />
      </g>
    </Scene>
  )
}

/** 中秋白天：桂花枝、月饼和玉兔，等月亮出来 */
export function MidautumnDay() {
  return (
    <Scene>
      <path d="M340 30 Q270 50 200 100" stroke="#6b5a3a" strokeWidth="4" fill="none" />
      {[
        [300, 50],
        [260, 66],
        [226, 86],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <ellipse
            cx={x}
            cy={y - 10}
            rx="14"
            ry="6"
            fill="#4f8a4f"
            transform={`rotate(-30 ${x} ${y - 10})`}
          />
          <Blossom x={x + 6} y={y + 8} r={4} color="#f2b33c" center="#e08a1c" />
        </g>
      ))}
      <g transform="translate(150 206)">
        <ellipse cx="0" cy="34" rx="70" ry="10" fill="#000000" opacity="0.06" />
        {[24, 8].map(y => (
          <g key={y}>
            <rect x="-42" y={y - 8} width="84" height="18" rx="6" fill="#c98a32" />
            <ellipse cx="0" cy={y - 8} rx="42" ry="10" fill="#e0a84a" />
          </g>
        ))}
        <ellipse cx="0" cy="-2" rx="26" ry="5" fill="none" stroke="#a8702a" strokeWidth="2" />
      </g>
      <g transform="translate(270 200)">
        <ellipse cx="0" cy="10" rx="26" ry="20" fill="#ffffff" stroke="#e2d6bc" strokeWidth="2" />
        <circle cx="-18" cy="-8" r="13" fill="#ffffff" stroke="#e2d6bc" strokeWidth="2" />
        <ellipse cx="-22" cy="-30" rx="4" ry="14" fill="#ffffff" stroke="#e2d6bc" strokeWidth="2" />
        <ellipse cx="-12" cy="-30" rx="4" ry="14" fill="#ffffff" stroke="#e2d6bc" strokeWidth="2" />
        <circle cx="-22" cy="-10" r="2" fill="#d6453a" />
      </g>
    </Scene>
  )
}
