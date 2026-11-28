import { Blossom, Cloud, Scene } from './shapes'

const MAPLE_PATH =
  'M0 -16 L4 -8 L12 -11 L9 -3 L16 0 L9 3 L11 10 L3 7 L0 16 L-3 7 L-11 10 L-9 3 L-16 0 L-9 -3 L-12 -11 L-4 -8 Z'

/** 立秋：梧桐一叶落，寒蝉鸣 */
export function Liqiu() {
  return (
    <Scene>
      <g stroke="#8a9a6c" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7">
        <path d="M110 70 q40 -20 80 0 q20 10 10 24" />
        <path d="M130 110 q50 -16 90 4" />
      </g>
      <g transform="translate(250 100) rotate(-24)">
        <path
          d="M0 -60 C40 -50 56 -10 40 26 C28 50 8 56 0 62 C-8 56 -28 50 -40 26 C-56 -10 -40 -50 0 -60 Z"
          fill="#a8b84a"
        />
        <path
          d="M0 -50 L0 76 M0 -20 L-26 -2 M0 -20 L26 -2 M0 10 L-30 26 M0 10 L30 26"
          stroke="#7a8a2c"
          strokeWidth="2.5"
        />
      </g>
      <path d="M60 250 Q120 210 210 216" stroke="#6b5a3a" strokeWidth="5" fill="none" />
      <g transform="translate(140 204) rotate(-8)">
        <ellipse cx="0" cy="0" rx="26" ry="10" fill="#4a3a22" />
        <circle cx="-26" cy="0" r="8" fill="#3a2a18" />
        <circle cx="-30" cy="-5" r="2.5" fill="#c9b27a" />
        <circle cx="-30" cy="5" r="2.5" fill="#c9b27a" />
        <path
          d="M-14 -4 C10 -22 40 -18 48 -6 C30 -4 6 -2 -14 -4 Z M-14 4 C10 22 40 18 48 6 C30 4 6 2 -14 4 Z"
          fill="#e8f0e0"
          fillOpacity="0.7"
          stroke="#8a9a6c"
          strokeWidth="1.5"
        />
      </g>
    </Scene>
  )
}

/** 处暑：禾乃登，放河灯 */
export function Chushu() {
  return (
    <Scene>
      <rect x="0" y="196" width="340" height="64" fill="#9cc3d0" opacity="0.55" />
      <g stroke="#b8902a" strokeWidth="3" fill="none" strokeLinecap="round">
        {[220, 250, 280, 310].map((x, i) => (
          <path key={x} d={`M${x} 200 Q${x + 6} 120 ${x + 30} ${100 + i * 6}`} />
        ))}
      </g>
      {[220, 250, 280, 310].map((x, i) =>
        Array.from({ length: 5 }, (_, j) => (
          <ellipse
            key={`${x}-${j}`}
            cx={x + 22 + j * 3}
            cy={104 + i * 6 + j * 8}
            rx="4"
            ry="7"
            fill="#e2b33c"
            transform={`rotate(-30 ${x + 22 + j * 3} ${104 + i * 6 + j * 8})`}
          />
        ))
      )}
      {[
        [90, 222],
        [150, 236],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <ellipse cx="0" cy="12" rx="40" ry="6" fill="#f6c86a" opacity="0.35" />
          {[-60, -30, 0, 30, 60].map(angle => (
            <path
              key={angle}
              d="M0 8 C-8 -2 -6 -14 0 -20 C6 -14 8 -2 0 8 Z"
              fill="#f28aa6"
              transform={`rotate(${angle} 0 8)`}
            />
          ))}
          <circle cx="0" cy="-2" r="4" fill="#ffe680" />
        </g>
      ))}
    </Scene>
  )
}

/** 白露：草叶凝露，新月 */
export function Bailu() {
  return (
    <Scene>
      <path d="M118 40 a26 26 0 1 0 22 40 a20 20 0 1 1 -22 -40 Z" fill="#ffffff" />
      <g stroke="#6a9a7a" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M200 260 Q196 180 230 120" />
        <path d="M240 260 Q250 190 300 150" />
        <path d="M270 260 Q262 200 228 170" />
        <path d="M310 260 Q316 210 336 190" />
      </g>
      {[
        [230, 124, 7],
        [298, 152, 6],
        [228, 172, 5],
        [262, 214, 6],
        [334, 192, 5],
      ].map(([cx, cy, r]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill="#d4eef4" stroke="#8cc4d2" strokeWidth="1.5" />
          <circle cx={cx - r / 3} cy={cy - r / 3} r={r / 3} fill="#ffffff" />
        </g>
      ))}
    </Scene>
  )
}

/** 秋分：昼夜平分，桂花飘香 */
export function Qiufen() {
  return (
    <Scene>
      <g transform="translate(240 100)">
        <path d="M0 -64 A64 64 0 0 1 0 64 Z" fill="#2f3a5a" />
        <path d="M0 -64 A64 64 0 0 0 0 64 Z" fill="#ffc25a" />
        <circle cx="22" cy="-18" r="2" fill="#ffffff" />
        <circle cx="34" cy="14" r="1.5" fill="#ffffff" />
      </g>
      <path d="M90 250 Q140 200 210 196" stroke="#6b5a3a" strokeWidth="4" fill="none" />
      {[
        [130, 214],
        [160, 202],
        [190, 194],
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
          <Blossom x={x + 6} y={y + 8} r={3.5} color="#f2b33c" center="#e08a1c" />
        </g>
      ))}
    </Scene>
  )
}

function Chrysanthemum({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g>
      {Array.from({ length: 18 }, (_, i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y - r / 2}
          rx={r / 7}
          ry={r / 2}
          fill={color}
          transform={`rotate(${i * 20} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r={r / 4} fill="#b8761c" />
    </g>
  )
}

/** 寒露：菊有黄华，登高望远 */
export function Hanlu() {
  return (
    <Scene>
      <path d="M90 200 L150 120 L190 170 L230 110 L300 200 Z" fill="#c8b8a0" opacity="0.5" />
      <path
        d="M244 250 Q240 210 248 170 M292 250 Q300 216 296 186"
        stroke="#4f7a3f"
        strokeWidth="3"
        fill="none"
      />
      <ellipse cx="266" cy="214" rx="18" ry="7" fill="#5e8a4a" transform="rotate(-20 266 214)" />
      <Chrysanthemum x={248} y={156} r={46} color="#f2c14e" />
      <Chrysanthemum x={298} y={182} r={34} color="#e8a033" />
    </Scene>
  )
}

/** 霜降：枫叶挂霜，吃柿子 */
export function Shuangjiang() {
  return (
    <Scene>
      <path d="M340 30 Q270 50 200 110" stroke="#5a3a2a" strokeWidth="4" fill="none" />
      {[
        [300, 56],
        [256, 80],
        [220, 112],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy + 20} r="18" fill="#f07a1c" />
          <path
            d={`M${cx - 10} ${cy + 4} L${cx} ${cy + 8} L${cx + 10} ${cy + 4} L${cx + 4} ${cy + 10} L${cx} ${cy + 2} L${cx - 4} ${cy + 10} Z`}
            fill="#3f6a2a"
          />
        </g>
      ))}
      {[
        [130, 180, 20, '#c2401c'],
        [170, 214, -30, '#d9603b'],
        [96, 222, 50, '#b8341a'],
      ].map(([x, y, angle, color]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(1.6)`}>
          <path
            d={MAPLE_PATH}
            fill={color as string}
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
        </g>
      ))}
      <Cloud x={70} y={40} scale={0.8} fill="#ffffff" opacity={0.7} />
    </Scene>
  )
}
