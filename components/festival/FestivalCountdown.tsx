'use client'

import { useBeijingTime } from '@/hooks/useBeijingTime'
import { useFestivalSkin } from '@/hooks/useFestivalSkin'
import { findUpcomingFestival, formatLunarDate } from '@/lib/festival/festivals'
import { useFestivalSkinStore } from '@/stores/festivalSkinStore'

/** 提前几天预告 */
const PREVIEW_DAYS = 7

/** 首页平时标题下的一行：今天的农历日期、一周内即将到来的节日或节气，以及北京时间 */
export function FestivalCountdown() {
  const { today } = useFestivalSkin()
  const mode = useFestivalSkinStore(state => state.mode)
  const solarTerms = useFestivalSkinStore(state => state.solarTermsEnabled)
  const beijingTime = useBeijingTime()

  if (!today) return <p className="min-h-4" aria-hidden />

  const lunar = formatLunarDate(today)
  const upcoming =
    mode === 'auto' ? findUpcomingFestival(today, PREVIEW_DAYS, { solarTerms }) : null
  const parts = [
    lunar,
    upcoming &&
      (upcoming.days === 1
        ? `明天是${upcoming.skin.name}`
        : `距${upcoming.skin.name}还有 ${upcoming.days} 天`),
  ].filter(Boolean)

  return (
    <p className="text-muted-foreground min-h-4 text-xs leading-4">
      <span data-testid="festival-countdown">{parts.join(' · ')}</span>
      {beijingTime && (
        <span className="tabular-nums" data-testid="beijing-time">
          {` · 北京时间 ${beijingTime}`}
        </span>
      )}
    </p>
  )
}
