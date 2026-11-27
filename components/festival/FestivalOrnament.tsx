import type { FestivalSkinId } from '@/lib/festival/festivals'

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
        <rect x="170" y="104" width="14" height="28" rx="4" fill="#4d7c3a" />
        <ellipse cx="140" cy="188" rx="58" ry="62" fill="#e8650f" />
        <ellipse cx="214" cy="188" rx="58" ry="62" fill="#e8650f" />
        <ellipse cx="177" cy="186" rx="50" ry="66" fill="#ff7a1a" />
        <polygon points="146,170 166,170 156,152" fill="#2a1405" />
        <polygon points="188,170 208,170 198,152" fill="#2a1405" />
        <path
          d="M134 200 L148 212 L160 200 L174 214 L188 200 L202 214 L216 200 L222 206 Q177 240 128 206 Z"
          fill="#2a1405"
        />
      </svg>
    </>
  )
}

/** 首页节日横幅右侧的主装饰，绘制在 340×260 的盒子里 */
export function FestivalOrnament({ skin, year }: { skin: FestivalSkinId; year: number }) {
  switch (skin) {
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
