const BULB_COLORS = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db']

/** 圣诞皮肤：挂在顶栏下沿的一串彩灯 */
export function FestivalLights() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -bottom-2 flex justify-around overflow-hidden"
    >
      {Array.from({ length: 26 }, (_, i) => {
        const color = BULB_COLORS[i % BULB_COLORS.length]
        return (
          <span
            key={i}
            className={`festival-bulb block h-[11px] w-2 rounded-[50%_50%_45%_45%] ${
              i >= 11 ? 'hidden sm:block' : ''
            }`}
            style={{
              background: color,
              boxShadow: `0 0 8px ${color}`,
              rotate: i % 2 ? '8deg' : '-8deg',
              animationDelay: `${(i % 4) * 0.4}s`,
            }}
          />
        )
      })}
    </div>
  )
}
