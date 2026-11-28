import { Cloud, RainLines, Scene, Sun } from './shapes'

/** 立夏：绿荫浓密，挂立夏蛋 */
export function Lixia() {
  return (
    <Scene>
      <Sun cx={96} cy={60} r={28} color="#fff3b0" rays="#ffe680" />
      <rect x="262" y="150" width="16" height="110" rx="4" fill="#7a5a3a" />
      {[
        [270, 90, 52],
        [230, 118, 40],
        [308, 120, 40],
        [262, 140, 36],
      ].map(([cx, cy, r]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          fill={cx === 270 ? '#4f9a4a' : '#5eab55'}
        />
      ))}
      <path d="M200 120 L200 168" stroke="#c2456e" strokeWidth="2" />
      <path
        d="M186 168 L214 168 L210 200 Q200 214 190 200 Z"
        fill="none"
        stroke="#c2456e"
        strokeWidth="2"
      />
      <path
        d="M188 180 L212 180 M190 192 L210 192 M196 168 L194 204 M204 168 L206 204"
        stroke="#c2456e"
        strokeWidth="1.5"
      />
      <ellipse cx="200" cy="188" rx="10" ry="13" fill="#f6e3c4" />
    </Scene>
  )
}

function WheatEar({ x, y, angle, color }: { x: number; y: number; angle: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M0 0 L0 130" stroke="#8a9a3c" strokeWidth="3" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <ellipse
            cx="-6"
            cy={8 + i * 9}
            rx="5"
            ry="8"
            fill={color}
            transform={`rotate(-25 -6 ${8 + i * 9})`}
          />
          <ellipse
            cx="6"
            cy={8 + i * 9}
            rx="5"
            ry="8"
            fill={color}
            transform={`rotate(25 6 ${8 + i * 9})`}
          />
        </g>
      ))}
      <path d="M0 0 L-4 -22 M0 0 L4 -22" stroke={color} strokeWidth="1.5" />
    </g>
  )
}

/** 小满：麦粒渐满 */
export function Xiaoman() {
  return (
    <Scene>
      <Sun cx={96} cy={64} r={24} color="#ffffff" />
      <WheatEar x={200} y={60} angle={-8} color="#c9b84a" />
      <WheatEar x={240} y={40} angle={4} color="#b5c45a" />
      <WheatEar x={280} y={66} angle={12} color="#c9b84a" />
      <WheatEar x={316} y={90} angle={18} color="#a8c060" />
      <path d="M150 260 Q240 220 340 240 L340 260 Z" fill="#c8c878" opacity="0.6" />
    </Scene>
  )
}

/** 芒种：水田插秧，青梅煮酒 */
export function Mangzhong() {
  return (
    <Scene>
      <Cloud x={100} y={24} scale={1.2} fill="#ffffff" />
      <RainLines x={120} y={86} width={120} height={40} color="#8ac2a8" count={6} />
      <rect x="90" y="176" width="250" height="84" fill="#9ccfc0" opacity="0.7" />
      <g stroke="#3f9a5a" strokeWidth="3" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => {
          const x = 112 + (i % 6) * 38
          const y = 196 + Math.floor(i / 6) * 34
          return <path key={i} d={`M${x} ${y} l-6 -18 M${x} ${y} l0 -22 M${x} ${y} l6 -18`} />
        })}
      </g>
      <g transform="translate(260 70)">
        <path d="M-40 30 L0 0 L40 30 Z" fill="#d9b56a" />
        <path d="M-40 30 L40 30" stroke="#a8823a" strokeWidth="3" />
      </g>
      {[
        [196, 130],
        [214, 140],
        [206, 120],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="9" fill="#9ccc4a" />
      ))}
    </Scene>
  )
}

/** 夏至：白昼最长，吃夏至面 */
export function Xiazhi() {
  return (
    <Scene>
      <Sun cx={250} cy={86} r={44} color="#ffb73a" rays="#ffd27a" />
      <g transform="translate(110 168)">
        <path
          d="M0 0 H110 Q106 60 55 64 Q4 60 0 0 Z"
          fill="#ffffff"
          stroke="#e8c98a"
          strokeWidth="3"
        />
        <path d="M10 14 H100" stroke="#3a7ac0" strokeWidth="4" />
        <ellipse cx="55" cy="2" rx="54" ry="10" fill="#f6e3b0" />
        <g stroke="#e8c070" strokeWidth="3" fill="none">
          <path d="M16 0 q12 -8 24 0 t24 0 t24 0" />
          <path d="M20 4 q12 -8 24 0 t24 0 t24 0" />
        </g>
        <path
          d="M78 -6 L118 -46 M86 -4 L124 -40"
          stroke="#7a4a2a"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse cx="34" cy="-2" rx="8" ry="4" fill="#5eab55" />
      </g>
    </Scene>
  )
}

const LOTUS_PETALS = [-60, -30, 0, 30, 60]

/** 小暑：荷风送香，食新藕 */
export function Xiaoshu() {
  return (
    <Scene>
      <circle cx="270" cy="62" r="34" fill="#ffffff" opacity="0.6" />
      <path d="M216 236 Q210 200 220 150" stroke="#3f8a5f" strokeWidth="4" fill="none" />
      <ellipse cx="270" cy="220" rx="70" ry="22" fill="#3f9a6a" />
      <path
        d="M270 220 L216 212 M270 220 L254 198 M270 220 L300 200 M270 220 L330 216"
        stroke="#2f7a52"
        strokeWidth="2"
      />
      {LOTUS_PETALS.map(angle => (
        <path
          key={angle}
          d="M220 150 C206 128 208 100 220 86 C232 100 234 128 220 150 Z"
          fill={Math.abs(angle) === 60 ? '#f7b7c6' : '#f28aa6'}
          transform={`rotate(${angle} 220 150)`}
        />
      ))}
      <g transform="translate(96 200)">
        {[0, 34, 68].map(dx => (
          <ellipse
            key={dx}
            cx={dx}
            cy="0"
            rx="20"
            ry="14"
            fill="#efe2c8"
            stroke="#cbb48a"
            strokeWidth="2"
          />
        ))}
        {[0, 34, 68].map(dx => (
          <g key={`h-${dx}`} fill="#cbb48a">
            <circle cx={dx - 6} cy="-2" r="2.5" />
            <circle cx={dx + 5} cy="-3" r="2.5" />
            <circle cx={dx} cy="5" r="2.5" />
          </g>
        ))}
      </g>
    </Scene>
  )
}

/** 大暑：腐草为萤，西瓜消暑 */
export function Dashu() {
  return (
    <Scene>
      <circle cx="96" cy="56" r="22" fill="#f6efc0" opacity="0.9" />
      <path
        d="M0 260 Q60 200 90 260 M70 260 Q110 190 140 260 M300 260 Q320 196 340 230"
        stroke="#3f7a5a"
        strokeWidth="4"
        fill="none"
      />
      <g transform="translate(240 200)">
        <path d="M-74 0 A74 74 0 0 0 74 0 Z" fill="#3f8a3f" />
        <path d="M-66 0 A66 66 0 0 0 66 0 Z" fill="#f6f2c8" />
        <path d="M-60 0 A60 60 0 0 0 60 0 Z" fill="#e8434a" />
        {[
          [-30, 14],
          [-10, 28],
          [12, 20],
          [32, 12],
          [0, 44],
          [-22, 36],
          [24, 38],
        ].map(([dx, dy]) => (
          <ellipse key={`${dx}-${dy}`} cx={dx} cy={dy} rx="2.5" ry="4" fill="#2a1a1a" />
        ))}
      </g>
      {[
        [150, 120],
        [190, 90],
        [130, 170],
        [300, 110],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill="#fff6a8" opacity="0.9" />
      ))}
    </Scene>
  )
}
