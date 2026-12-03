import {
  ChildrensDay,
  Chongyang,
  FathersDay,
  Laba,
  LanternFestival,
  MidautumnDay,
  MothersDay,
  NationalDay,
  Qixi,
  Xiaonian,
} from './holidays/MoreHolidayScenes'

const HEART_PATH =
  'M12 21s-7.5-4.6-10-9.2C.4 8.6 2.1 4.5 6 4.1c2.2-.2 4.1 1 6 3.1 1.9-2.1 3.8-3.3 6-3.1 3.9.4 5.6 4.5 4 7.7C19.5 16.4 12 21 12 21z'

function Burst({ color, size, className }: { color: string; size: number; className: string }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} className={className}>
      <g stroke={color} strokeWidth="3" strokeLinecap="round">
        <line x1="40" y1="6" x2="40" y2="22" />
        <line x1="40" y1="58" x2="40" y2="74" />
        <line x1="6" y1="40" x2="22" y2="40" />
        <line x1="58" y1="40" x2="74" y2="40" />
        <line x1="16" y1="16" x2="27" y2="27" />
        <line x1="53" y1="53" x2="64" y2="64" />
        <line x1="64" y1="16" x2="53" y2="27" />
        <line x1="27" y1="53" x2="16" y2="64" />
      </g>
    </svg>
  )
}

function Tree() {
  return (
    <svg viewBox="0 0 340 260" className="absolute inset-0 size-full">
      <ellipse cx="220" cy="250" rx="130" ry="16" fill="#ffffff" opacity="0.92" />
      <rect x="211" y="214" width="18" height="32" rx="3" fill="#7a4a2a" />
      <polygon points="220,40 280,130 160,130" fill="#3a9a63" />
      <polygon points="220,80 295,180 145,180" fill="#2f8a57" />
      <polygon points="220,120 308,222 132,222" fill="#277a4b" />
      <g stroke="#ffffff" strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M160 130 Q190 122 220 130 Q250 138 280 130" />
        <path d="M145 180 Q182 170 220 180 Q258 190 295 180" />
        <path d="M132 222 Q176 212 220 222 Q264 232 308 222" />
      </g>
      <polygon
        points="220,16 226,31 242,32 230,42 234,58 220,49 206,58 210,42 198,32 214,31"
        fill="#f4c542"
      />
      <circle cx="202" cy="108" r="6" fill="#e74c3c" />
      <circle cx="238" cy="150" r="6" fill="#f4c542" />
      <circle cx="190" cy="162" r="5" fill="#ffffff" />
      <circle cx="252" cy="200" r="6" fill="#e74c3c" />
      <circle cx="182" cy="204" r="6" fill="#f4c542" />
      <circle cx="232" cy="100" r="5" fill="#ffffff" />
      <rect x="64" y="208" width="46" height="40" rx="4" fill="#d23c37" />
      <rect x="83" y="208" width="8" height="40" fill="#f4c542" />
      <rect x="64" y="221" width="46" height="7" fill="#f4c542" />
      <rect x="116" y="224" width="30" height="24" rx="3" fill="#f4c542" />
      <rect x="128" y="224" width="6" height="24" fill="#d23c37" />
    </svg>
  )
}

function NewYear({ year }: { year: number }) {
  return (
    <>
      <Burst color="#d9a21b" size={76} className="absolute top-2 left-7" />
      <Burst color="#f28aa6" size={46} className="absolute top-5 right-2.5" />
      {/* 跨年倒计时：指针差一点到 12 点 */}
      <svg viewBox="0 0 80 80" className="absolute top-3 left-[150px] size-[64px]">
        <circle cx="40" cy="40" r="34" fill="#ffffff" stroke="#d9a21b" strokeWidth="5" />
        <g stroke="#1e2a55" strokeWidth="3" strokeLinecap="round">
          <line x1="40" y1="12" x2="40" y2="18" />
          <line x1="68" y1="40" x2="62" y2="40" />
          <line x1="40" y1="68" x2="40" y2="62" />
          <line x1="12" y1="40" x2="18" y2="40" />
          <line x1="40" y1="40" x2="40" y2="20" />
          <line x1="40" y1="40" x2="34" y2="22" />
        </g>
        <circle cx="40" cy="40" r="3" fill="#d9a21b" />
      </svg>
      <div
        className="absolute right-1.5 bottom-6 text-[140px] leading-none font-extrabold tracking-[-6px] text-transparent"
        style={{ WebkitTextStroke: '2px #d9a21b' }}
      >
        {year}
      </div>
    </>
  )
}

function Lanterns() {
  return (
    <>
      <svg viewBox="0 0 340 260" className="absolute inset-0 size-full">
        <line x1="160" y1="0" x2="160" y2="36" stroke="#ffd98a" strokeWidth="2" />
        <rect x="142" y="34" width="36" height="11" rx="2" fill="#e2a82b" />
        <ellipse cx="160" cy="94" rx="58" ry="50" fill="#e8343b" />
        <path
          d="M160 44 C132 60 132 128 160 144 M160 44 C188 60 188 128 160 144 M160 44 C112 62 112 126 160 144 M160 44 C208 62 208 126 160 144"
          stroke="#a8141a"
          strokeWidth="2"
          fill="none"
          opacity="0.55"
        />
        <rect x="142" y="142" width="36" height="11" rx="2" fill="#e2a82b" />
        <g stroke="#ffd98a" strokeWidth="2" strokeLinecap="round">
          <line x1="152" y1="153" x2="150" y2="196" />
          <line x1="160" y1="153" x2="160" y2="200" />
          <line x1="168" y1="153" x2="170" y2="196" />
        </g>
        {/* 一挂鞭炮 */}
        <line x1="56" y1="0" x2="56" y2="146" stroke="#8a5a2a" strokeWidth="2" />
        {Array.from({ length: 7 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${56 + (i % 2 ? 4 : -16)} ${14 + i * 19}) rotate(${i % 2 ? 20 : -20})`}
          >
            <rect width="12" height="22" rx="2" fill="#d81e26" />
            <rect y="8" width="12" height="4" fill="#ffd98a" />
          </g>
        ))}
        <line x1="280" y1="0" x2="280" y2="70" stroke="#ffd98a" strokeWidth="2" />
        <rect x="267" y="68" width="26" height="9" rx="2" fill="#e2a82b" />
        <ellipse cx="280" cy="112" rx="42" ry="36" fill="#e8343b" />
        <path
          d="M280 76 C260 88 260 136 280 148 M280 76 C300 88 300 136 280 148"
          stroke="#a8141a"
          strokeWidth="2"
          fill="none"
          opacity="0.55"
        />
        <rect x="267" y="146" width="26" height="9" rx="2" fill="#e2a82b" />
        <g stroke="#ffd98a" strokeWidth="2" strokeLinecap="round">
          <line x1="275" y1="155" x2="274" y2="186" />
          <line x1="285" y1="155" x2="286" y2="186" />
        </g>
      </svg>
      <div className="absolute bottom-7 left-6 flex size-[76px] rotate-45 items-center justify-center rounded-md border-[3px] border-[#e2a82b] bg-[#d81e26]">
        <span className="font-long-cang -rotate-45 text-[52px] leading-none text-[#ffd98a]">
          福
        </span>
      </div>
    </>
  )
}

function Hearts() {
  return (
    <svg viewBox="0 0 340 260" className="absolute inset-0 size-full">
      <g transform="translate(40 120) scale(4.4)">
        <path d={HEART_PATH} fill="#ff9db5" />
      </g>
      <g transform="translate(118 22) scale(8.6)">
        <path d={HEART_PATH} fill="#d6336c" />
      </g>
      <path
        d="M170 70 C178 58 192 54 204 58"
        stroke="#ffffff"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* 一枝玫瑰 */}
      <g transform="translate(290 170)">
        <path d="M0 0 Q-4 40 2 80" stroke="#3f7a3f" strokeWidth="4" fill="none" />
        <ellipse cx="-12" cy="44" rx="12" ry="5" fill="#4f8a4f" transform="rotate(-30 -12 44)" />
        <circle cx="0" cy="-6" r="18" fill="#c2255c" />
        <path
          d="M-10 -10 q10 -10 20 0 q-10 6 -20 0 M-14 0 q14 10 28 0"
          stroke="#8a1a40"
          strokeWidth="2"
          fill="none"
        />
      </g>
      <line
        x1="34"
        y1="226"
        x2="318"
        y2="64"
        stroke="#7a3550"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <polygon points="324,60 302,62 312,80" fill="#7a3550" />
      <g stroke="#7a3550" strokeWidth="3" strokeLinecap="round">
        <line x1="40" y1="222" x2="30" y2="208" />
        <line x1="50" y1="216" x2="40" y2="202" />
        <line x1="40" y1="222" x2="26" y2="226" />
        <line x1="50" y1="216" x2="36" y2="220" />
      </g>
    </svg>
  )
}

function Zongzi() {
  return (
    <svg viewBox="0 0 340 260" className="absolute inset-0 size-full">
      <ellipse cx="96" cy="70" rx="64" ry="18" transform="rotate(-28 96 70)" fill="#6aa86f" />
      <line x1="44" y1="98" x2="150" y2="42" stroke="#4d8a54" strokeWidth="2" />
      <g transform="translate(160 54)">
        <polygon
          points="76,0 150,136 2,136"
          fill="#3f8f57"
          stroke="#2a6b3e"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M76 0 L48 136 M76 0 L104 136" stroke="#2a6b3e" strokeWidth="2" opacity="0.5" />
        <line
          x1="24"
          y1="96"
          x2="128"
          y2="96"
          stroke="#c9a227"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="52"
          y1="44"
          x2="100"
          y2="44"
          stroke="#c9a227"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
      {/* 龙舟 */}
      <g transform="translate(20 214)">
        <path d="M0 10 Q140 34 290 10 L284 20 Q140 44 8 20 Z" fill="#c2401c" />
        <path d="M290 10 q14 -12 8 -26 q-6 8 -14 6 q8 8 6 20 Z" fill="#c2401c" />
        <circle cx="291" cy="-6" r="2" fill="#ffd98a" />
        <path d="M0 10 q-8 -10 -4 -20 q4 10 10 12 Z" fill="#c2401c" />
        <g stroke="#3a2a22" strokeWidth="3" strokeLinecap="round">
          {[60, 110, 160, 210].map(x => (
            <line key={x} x1={x} y1="14" x2={x - 14} y2="40" />
          ))}
        </g>
        <path d="M40 22 Q140 40 260 22" stroke="#ffd98a" strokeWidth="2" fill="none" />
      </g>
      <g transform="translate(70 128) rotate(-12)">
        <polygon
          points="44,0 88,80 0,80"
          fill="#4d9c62"
          stroke="#2a6b3e"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <line
          x1="14"
          y1="56"
          x2="74"
          y2="56"
          stroke="#c9a227"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

function Moon() {
  return (
    <>
      <div className="absolute top-[26px] right-[70px] size-40 rounded-full bg-[#f7e2a6] shadow-[0_0_0_16px_rgba(247,226,166,0.07),0_0_90px_rgba(247,226,166,0.45)]">
        <span className="absolute top-[46px] left-[38px] size-[26px] rounded-full bg-[rgba(150,110,40,0.12)]" />
        <span className="absolute top-[86px] left-[92px] size-9 rounded-full bg-[rgba(150,110,40,0.1)]" />
        <span className="absolute top-[110px] left-[60px] size-4 rounded-full bg-[rgba(150,110,40,0.12)]" />
      </div>
      <svg viewBox="0 0 340 260" className="absolute inset-0 size-full">
        <path
          d="M120 196 c0-14 12-24 26-22 c4-14 22-20 34-10 c10-8 28-4 32 10 c14 0 22 10 20 22 Z"
          fill="#ffffff"
          opacity="0.16"
        />
        <path
          d="M220 150 c0-10 9-17 19-16 c3-10 16-14 24-7 c8-5 20-2 22 7 c10 0 16 8 14 16 Z"
          fill="#ffffff"
          opacity="0.12"
        />
        <g fill="#f2c14e">
          <circle cx="70" cy="200" r="3" />
          <circle cx="80" cy="192" r="2.5" />
          <circle cx="62" cy="190" r="2.5" />
          <circle cx="74" cy="182" r="2" />
        </g>
        {/* 一摞月饼 */}
        <g transform="translate(150 206)">
          <ellipse cx="0" cy="34" rx="70" ry="10" fill="#ffffff" opacity="0.18" />
          {[24, 8].map(y => (
            <g key={y}>
              <rect x="-42" y={y - 8} width="84" height="18" rx="6" fill="#c98a32" />
              <ellipse cx="0" cy={y - 8} rx="42" ry="10" fill="#e0a84a" />
            </g>
          ))}
          <ellipse cx="0" cy="-2" rx="26" ry="5" fill="none" stroke="#a8702a" strokeWidth="2" />
          <path d="M-8 -2 h16 M0 -6 v8" stroke="#a8702a" strokeWidth="2" />
        </g>
        <path d="M30 230 Q60 196 96 186" stroke="#5b6a3a" strokeWidth="2" fill="none" />
      </svg>
    </>
  )
}

function Pumpkin() {
  return (
    <>
      <div className="absolute top-[18px] right-10 size-[92px] rounded-full bg-[#f6d58a] opacity-90 shadow-[0_0_60px_rgba(246,213,138,0.35)]" />
      <svg viewBox="0 0 340 260" className="absolute inset-0 size-full">
        {/* 糖果 */}
        {[
          [40, 226, '#9b6be0'],
          [306, 232, '#ffd27a'],
        ].map(([x, y, color]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(-18)`}>
            <path d="M-26 -8 L-14 0 L-26 8 Z M26 -8 L14 0 L26 8 Z" fill={color as string} />
            <ellipse cx="0" cy="0" rx="15" ry="10" fill={color as string} />
            <path d="M-6 -8 L6 8" stroke="#ffffff" strokeWidth="3" opacity="0.6" />
          </g>
        ))}
        <defs>
          {/* 南瓜瓣：左上受光，边缘压暗 */}
          <radialGradient id="pumpkin-lobe" cx="38%" cy="30%" r="75%">
            <stop offset="0" stopColor="#ffb347" />
            <stop offset="0.45" stopColor="#f47a12" />
            <stop offset="1" stopColor="#b3440a" />
          </radialGradient>
          <radialGradient id="pumpkin-lobe-back" cx="40%" cy="30%" r="80%">
            <stop offset="0" stopColor="#f0862a" />
            <stop offset="1" stopColor="#8f3507" />
          </radialGradient>
          {/* 刻出来的脸：里面点着蜡烛 */}
          <radialGradient id="pumpkin-glow" cx="50%" cy="45%" r="65%">
            <stop offset="0" stopColor="#fff3b0" />
            <stop offset="0.55" stopColor="#ffc53d" />
            <stop offset="1" stopColor="#f28a12" />
          </radialGradient>
          <linearGradient id="pumpkin-stem" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6b8f3a" />
            <stop offset="1" stopColor="#3b5a22" />
          </linearGradient>
          <filter id="pumpkin-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* 地面阴影 */}
        <ellipse
          cx="180"
          cy="238"
          rx="88"
          ry="7"
          fill="#000"
          opacity="0.45"
          filter="url(#pumpkin-blur)"
        />

        {/* 藤蔓和叶子 */}
        <path
          d="M190 120 q22 -14 34 -2 q10 12 -4 18 q-10 2 -8 -8"
          stroke="#4f7a2c"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M168 122 q-30 -22 -52 -8 q18 4 26 18 q14 -2 26 -10z" fill="#4f7a2c" />
        <path d="M120 116 q22 2 44 6" stroke="#2f5018" strokeWidth="1.5" fill="none" />

        {/* 瓣：先画后面的暗瓣，再画前面的亮瓣 */}
        <ellipse cx="120" cy="184" rx="40" ry="52" fill="url(#pumpkin-lobe-back)" />
        <ellipse cx="240" cy="184" rx="40" ry="52" fill="url(#pumpkin-lobe-back)" />
        <ellipse cx="148" cy="182" rx="44" ry="58" fill="url(#pumpkin-lobe)" />
        <ellipse cx="212" cy="182" rx="44" ry="58" fill="url(#pumpkin-lobe)" />
        <ellipse cx="180" cy="180" rx="42" ry="61" fill="url(#pumpkin-lobe)" />
        {/* 瓣之间的凹槽 */}
        <g stroke="#8f3507" strokeWidth="2" fill="none" opacity="0.55" strokeLinecap="round">
          <path d="M150 126 q-14 54 0 112" />
          <path d="M210 126 q14 54 0 112" />
          <path d="M120 140 q-10 44 2 92" />
          <path d="M240 140 q10 44 -2 92" />
        </g>
        {/* 高光 */}
        <path
          d="M160 138 q-10 20 -8 44"
          stroke="#ffe2a8"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          opacity="0.5"
        />

        {/* 弯弯的瓜蒂 */}
        <path
          d="M172 126 q-2 -16 6 -26 q6 -6 12 -2 q-6 8 -6 28z"
          fill="url(#pumpkin-stem)"
          stroke="#2f4a1a"
          strokeWidth="1"
        />

        {/* 脸：先画一层模糊的光，再画刻痕和发光的内部 */}
        <g fill="#ffb020" filter="url(#pumpkin-blur)" opacity="0.8">
          <path d="M146 176 l14 -22 l12 22z M188 176 l12 -22 l14 22z" />
          <path d="M138 196 q42 34 84 0 q-42 14 -84 0z" />
        </g>
        <g fill="url(#pumpkin-glow)" stroke="#6b2603" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M145 177 q2 -14 15 -24 q10 12 13 24 q-14 -4 -28 0z" />
          <path d="M187 177 q3 -12 13 -24 q13 10 15 24 q-14 -4 -28 0z" />
          <path d="M174 190 l6 -10 l6 10z" />
          <path d="M134 196 q46 18 92 0 q-4 22 -22 30 l-6 -10 l-8 12 l-10 -12 l-10 12 l-8 -12 l-6 10 q-18 -8 -22 -30z" />
        </g>
      </svg>
    </>
  )
}

/** 首页节日横幅右侧的主装饰，绘制在 340×260 的盒子里 */
export function FestivalOrnament({ theme, year }: { theme: string; year: number }) {
  switch (theme) {
    case 'christmas':
      return <Tree />
    case 'newyear':
      return <NewYear year={year} />
    case 'spring':
      return <Lanterns />
    case 'valentine':
      return <Hearts />
    case 'dragonboat':
      return <Zongzi />
    case 'midautumn':
      return <Moon />
    case 'halloween':
      return <Pumpkin />
    case 'midautumn-day':
      return <MidautumnDay />
    case 'lantern':
      return <LanternFestival />
    case 'qixi':
      return <Qixi />
    case 'chongyang':
      return <Chongyang />
    case 'laba':
      return <Laba />
    case 'xiaonian':
      return <Xiaonian />
    case 'children':
      return <ChildrensDay />
    case 'national':
      return <NationalDay />
    case 'mother':
      return <MothersDay />
    case 'father':
      return <FathersDay />
    default:
      return null
  }
}

/** 端午横幅底部的水波纹 */
export function FestivalWaves() {
  return (
    <svg
      viewBox="0 0 1000 80"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[72px] w-full"
      aria-hidden
    >
      <path
        d="M0 40 C80 20 160 60 250 40 S420 20 500 40 S680 60 750 40 S920 20 1000 40 V80 H0 Z"
        fill="#2f7a4b"
        opacity="0.18"
      />
      <path
        d="M0 56 C90 40 170 72 260 56 S430 40 520 56 S690 72 770 56 S930 40 1000 56 V80 H0 Z"
        fill="#2f7a4b"
        opacity="0.28"
      />
    </svg>
  )
}

/** Logo 上的圣诞帽 */
export function SantaHat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 28" className={className} aria-hidden>
      <path d="M4 20 C6 8 14 2 22 4 C26 5 28 9 27 14 L24 12 C22 10 19 12 20 20 Z" fill="#d23c37" />
      <rect x="2" y="18" width="22" height="7" rx="3.5" fill="#ffffff" />
      <circle cx="26.5" cy="15" r="3.5" fill="#ffffff" />
    </svg>
  )
}

export { HEART_PATH }
