'use client'

import { Sparkles } from 'lucide-react'
import { useBeijingTime } from '@/hooks/useBeijingTime'
import { FESTIVAL_SKINS, formatLunarDate, type FestivalSkin } from '@/lib/festival/festivals'
import { cn } from '@/lib/helpers'
import { FestivalOrnament, FestivalWaves } from './FestivalOrnament'
import { FestivalParticles } from './FestivalParticles'
import { SolarTermOrnament } from './SolarTermOrnament'

interface FestivalHeroProps {
  skin: FestivalSkin
  today: Date | null
  effects: boolean
  greeting: boolean
}

/** 元旦装饰上的年份：1 月显示当年，其余月份（含手动提前启用）显示即将到来的一年 */
function getGreetingYear(today: Date | null): number {
  const date = today ?? new Date()
  return date.getMonth() === 0 ? date.getFullYear() : date.getFullYear() + 1
}

/** 节日皮肤生效时替换首页标题区的横幅 */
export function FestivalHero({ skin, today, effects, greeting }: FestivalHeroProps) {
  const base = FESTIVAL_SKINS.default
  const { hero } = skin
  const beijingTime = useBeijingTime()

  return (
    <header
      className="relative flex min-h-[280px] items-start overflow-hidden rounded-3xl border px-5 py-6 sm:h-[260px] sm:min-h-0 sm:items-center sm:px-11 sm:py-10"
      style={{ background: hero.background, borderColor: hero.border }}
    >
      <FestivalParticles
        theme={skin.theme}
        effects={effects}
        spec={skin.particles}
        stars={skin.group === 'solarTerm' && skin.isNight}
      />
      {skin.id === 'dragonboat' && <FestivalWaves />}

      <div
        aria-hidden
        className="pointer-events-none absolute -right-2 -bottom-1.5 h-[260px] w-[340px] origin-bottom-right scale-[0.46] sm:top-0 sm:right-9 sm:bottom-auto sm:origin-top-right sm:scale-100"
      >
        {skin.group === 'solarTerm' ? (
          <SolarTermOrnament skinId={skin.id} night={skin.isNight} />
        ) : (
          <FestivalOrnament theme={skin.theme} year={getGreetingYear(today)} />
        )}
      </div>

      <div className="relative flex max-w-[32.5rem] flex-col items-start gap-3">
        <span
          className="inline-flex h-[26px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold tracking-wide"
          style={{
            background: hero.chipBackground,
            color: hero.chipText,
            boxShadow: `inset 0 0 0 1px ${hero.chipRing}`,
          }}
        >
          <Sparkles aria-hidden className="size-3.5" />
          {greeting ? skin.eyebrow : base.eyebrow}
        </span>
        <h1
          className={cn(
            'mt-2 sm:mt-0',
            greeting
              ? 'font-long-cang text-[2.75rem] leading-none font-normal sm:text-7xl'
              : 'text-[1.875rem] leading-tight font-bold tracking-tight sm:text-4xl'
          )}
          style={{ color: hero.text }}
        >
          {greeting ? skin.title : base.title}
        </h1>
        <p className="mt-1 text-sm leading-7 sm:mt-0 sm:text-base" style={{ color: hero.muted }}>
          {greeting ? skin.description : base.description}
        </p>
        <p className="hidden text-xs opacity-90 sm:block" style={{ color: hero.muted }}>
          {[
            today && formatLunarDate(today),
            skin.hou ? `三候：${skin.hou}` : `${skin.windowLabel}自动启用，结束后恢复你平时的主题`,
            beijingTime && `北京时间 ${beijingTime}`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
    </header>
  )
}
