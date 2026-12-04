'use client'

import type { ReactNode } from 'react'
import { BookOpen, CalendarCheck, Flame } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { useLast365CheckInCalendar, useWordStats } from '../hooks/useWord'
import { formatProgressPercent, getCheckInStreak } from '../utils/streak'

function Stat({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 sm:justify-center">
      <div className="bg-muted hidden size-8 shrink-0 items-center justify-center rounded-lg sm:flex">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="truncate text-lg leading-none font-bold tabular-nums sm:text-xl">
          {value}
        </div>
        <p className="text-muted-foreground mt-1 truncate text-[11px]">{label}</p>
      </div>
    </div>
  )
}

export function ProgressStats() {
  const { data: stats, isLoading } = useWordStats()
  const { data: recent } = useLast365CheckInCalendar()

  if (isLoading) {
    return (
      <Card className="gap-0 py-0">
        <CardContent className="flex items-center justify-center py-5">
          <LoadingSpinner />
        </CardContent>
      </Card>
    )
  }

  if (!stats) {
    return null
  }

  const streak = getCheckInStreak(recent?.calendar ?? [])
  const percent = Math.min(Math.max(stats.progress_percentage, 0), 100)

  return (
    <Card className="gap-0 rounded-2xl py-0 shadow-none">
      <CardContent className="p-3 sm:p-4">
        <div className="grid grid-cols-3 gap-2 divide-x sm:gap-4">
          <Stat
            icon={<Flame className="size-4 text-orange-500" />}
            value={
              <>
                {streak}
                <span className="text-muted-foreground ml-0.5 text-xs font-normal">天</span>
              </>
            }
            label={stats.today_checked_in || streak === 0 ? '连续打卡' : '连续打卡 · 今天还没学'}
          />
          <Stat
            icon={<CalendarCheck className="text-muted-foreground size-4" />}
            value={stats.check_in_days}
            label="累计打卡"
          />
          <Stat
            icon={<BookOpen className="text-muted-foreground size-4" />}
            value={stats.learned_words_count}
            label="已学单词"
          />
        </div>

        {stats.total_words > 0 && (
          <div className="mt-3 space-y-1.5">
            <div className="text-muted-foreground flex items-center justify-between text-xs">
              <span>当前词书进度 · 共 {stats.total_words} 词</span>
              <span className="text-foreground font-medium tabular-nums">
                {formatProgressPercent(percent)}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="单词学习进度"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="bg-primary/15 h-1.5 overflow-hidden rounded-full"
            >
              <div
                className="bg-primary h-full rounded-full transition-all duration-300"
                // 刚开始学习时保留一点可见长度
                style={{ width: `${percent > 0 ? Math.max(percent, 2) : 0}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
