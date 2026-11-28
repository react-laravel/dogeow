import { Bird, Blossom, Cloud, RainLines, Scene, Sun } from './shapes'

const WILLOW_STRANDS = [196, 226, 256, 286, 316]

function WillowStrands({ strands, leaf }: { strands: number[]; leaf: string }) {
  return (
    <>
      <path d="M160 6 Q250 26 340 12" stroke="#6b5a3a" strokeWidth="4" fill="none" />
      {strands.map((x, i) => {
        const length = 96 + (i % 3) * 26
        return (
          <g key={x}>
            <path
              d={`M${x} ${16 + i} Q${x - 8} ${length / 2} ${x + 4} ${length}`}
              stroke="#7fb069"
              strokeWidth="2"
              fill="none"
            />
            {Array.from({ length: 5 }, (_, j) => {
              const cx = x - 5 + (j % 2) * 8
              const cy = 32 + j * ((length - 32) / 5)
              return (
                <ellipse
                  key={j}
                  cx={cx}
                  cy={cy}
                  rx="6"
                  ry="2.4"
                  fill={leaf}
                  transform={`rotate(${j % 2 ? -35 : 35} ${cx} ${cy})`}
                />
              )
            })}
          </g>
        )
      })}
    </>
  )
}

/** 立春：咬春——一盘春卷，柳枝抽芽 */
export function Lichun() {
  return (
    <Scene>
      <Sun cx={110} cy={70} r={30} color="#ffffff" />
      <WillowStrands strands={WILLOW_STRANDS} leaf="#8cc084" />
      <ellipse cx="220" cy="214" rx="92" ry="20" fill="#ffffff" />
      <ellipse cx="220" cy="210" rx="80" ry="14" fill="#f3efe4" />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${168 + i * 36} ${178 - (i % 2) * 6}) rotate(-12)`}>
          <rect width="64" height="22" rx="11" fill="#e8b25a" />
          <path d="M10 4 L10 18 M22 4 L22 18" stroke="#c98a32" strokeWidth="2" />
        </g>
      ))}
      <path
        d="M120 230 q0 -26 14 -34 M134 196 q10 -2 14 6 M134 196 q-10 -4 -16 2"
        stroke="#4f9a5a"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </Scene>
  )
}

/** 雨水：春雨润物，嫩芽破土 */
export function Yushui() {
  return (
    <Scene>
      <Cloud x={150} y={20} scale={1.5} fill="#ffffff" />
      <Cloud x={70} y={46} scale={1} fill="#ffffff" opacity={0.75} />
      <RainLines x={120} y={96} width={190} height={90} color="#7fa3b8" count={16} />
      <path d="M60 244 Q200 200 340 236 L340 260 L60 260 Z" fill="#9cc58a" />
      <g stroke="#3f8f5b" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M230 228 q0 -24 2 -34" />
        <path d="M232 196 q-20 -14 -30 0 q14 8 30 0" fill="#7fbf6a" />
        <path d="M232 196 q18 -18 30 -4 q-14 10 -30 4" fill="#8fd07a" />
      </g>
    </Scene>
  )
}

/** 惊蛰：春雷惊百虫，桃花开，吃梨 */
export function Jingzhe() {
  return (
    <Scene>
      <Cloud x={130} y={14} scale={1.7} fill="#8f8aa8" />
      <path d="M220 86 L200 126 L222 126 L206 168 L246 116 L224 116 L238 86 Z" fill="#f4c542" />
      <path d="M340 150 Q290 170 250 210" stroke="#5a3a2a" strokeWidth="4" fill="none" />
      <Blossom x={300} y={164} r={7} color="#f6a6bd" />
      <Blossom x={270} y={186} r={6} color="#f28aa6" />
      <Blossom x={318} y={192} r={5} color="#f6a6bd" />
      <g transform="translate(120 170)">
        <path d="M24 6 C42 6 46 30 42 44 C38 60 10 60 6 44 C2 30 6 6 24 6 Z" fill="#e8d86a" />
        <path d="M24 6 q2 -10 8 -12" stroke="#7a5a2a" strokeWidth="3" fill="none" />
        <ellipse cx="34" cy="-4" rx="8" ry="4" fill="#6aa35a" transform="rotate(-20 34 -4)" />
      </g>
    </Scene>
  )
}

/** 春分：竖蛋与放风筝 */
export function Chunfen() {
  return (
    <Scene>
      <g transform="translate(244 30) rotate(10)">
        <path d="M0 -34 L28 0 L0 44 L-28 0 Z" fill="#e8603b" />
        <path d="M0 -34 L0 44 M-28 0 L28 0" stroke="#ffd27a" strokeWidth="3" />
      </g>
      <path d="M248 78 q-20 30 -6 54 q14 24 -10 50" stroke="#d9603b" strokeWidth="2" fill="none" />
      <path
        d="M248 78 Q160 170 110 260"
        stroke="#7a6a5a"
        strokeWidth="1.2"
        fill="none"
        opacity="0.6"
      />
      <Bird x={150} y={60} color="#23313f" />
      <Bird x={186} y={88} size={9} color="#23313f" />
      <ellipse cx="236" cy="240" rx="70" ry="10" fill="#ffffff" opacity="0.8" />
      {[206, 236, 266].map((x, i) => (
        <ellipse
          key={x}
          cx={x}
          cy={218 - (i % 2) * 2}
          rx="13"
          ry="20"
          fill={i === 1 ? '#f6e3c4' : '#ffffff'}
          stroke="#e2cfae"
          strokeWidth="2"
        />
      ))}
    </Scene>
  )
}

/** 清明：细雨、垂柳与青团 */
export function Qingming() {
  return (
    <Scene>
      <path d="M0 230 Q90 170 180 214 Q260 170 340 206 L340 260 L0 260 Z" fill="#b9d8b0" />
      <WillowStrands strands={[210, 250, 290, 330]} leaf="#6aa35a" />
      <RainLines x={110} y={30} width={140} height={120} color="#8fb3a0" count={14} />
      <ellipse cx="190" cy="228" rx="76" ry="16" fill="#ffffff" />
      {[150, 190, 230].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={210 - (i % 2) * 6} r="20" fill="#5e9b4a" />
          <ellipse cx={x - 7} cy={202 - (i % 2) * 6} rx="6" ry="4" fill="#8cc070" opacity="0.7" />
        </g>
      ))}
    </Scene>
  )
}

/** 谷雨：牡丹盛放，喝谷雨茶 */
export function Guyu() {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315]
  return (
    <Scene>
      <RainLines x={120} y={10} width={200} height={60} color="#c9a3b2" count={10} />
      <path d="M240 236 Q236 190 240 150" stroke="#4f8a4f" strokeWidth="4" fill="none" />
      <ellipse cx="214" cy="190" rx="26" ry="10" fill="#6aa35a" transform="rotate(-30 214 190)" />
      <ellipse cx="268" cy="200" rx="26" ry="10" fill="#5e9b4a" transform="rotate(25 268 200)" />
      {petals.map(angle => (
        <ellipse
          key={angle}
          cx="240"
          cy="112"
          rx="22"
          ry="36"
          fill="#e46a92"
          transform={`rotate(${angle} 240 130)`}
        />
      ))}
      {petals.map(angle => (
        <ellipse
          key={`in-${angle}`}
          cx="240"
          cy="120"
          rx="14"
          ry="22"
          fill="#f6a6bd"
          transform={`rotate(${angle + 22} 240 130)`}
        />
      ))}
      <circle cx="240" cy="130" r="9" fill="#f4c542" />
      <g transform="translate(96 196)">
        <path
          d="M0 0 H56 Q54 34 28 36 Q2 34 0 0 Z"
          fill="#ffffff"
          stroke="#cfd8c4"
          strokeWidth="2"
        />
        <ellipse cx="28" cy="2" rx="26" ry="5" fill="#b7cf8a" />
        <path
          d="M18 -10 q6 -8 0 -16 M34 -10 q6 -8 0 -16"
          stroke="#ffffff"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </Scene>
  )
}
