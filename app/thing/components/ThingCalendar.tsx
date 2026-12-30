'use client'

import { useMemo, useState } from 'react'
import {
  addMonths,
  addYears,
  format,
  getDaysInMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfYear,
} from 'date-fns'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/helpers'
import type { Item } from '../types'
import { getGalleryImageUrl } from '../utils/galleryImageUrl'
import {
  calendarDayKey,
  calendarMonthKey,
  calendarYearKey,
  groupCalendarItems,
  itemAddedDate,
} from '../utils/itemCalendar'
import ItemCard from './ItemCard'
import ThingImage from './ThingImage'

type CalendarMode = 'year' | 'month' | 'day'

interface ThingCalendarProps {
  items: Item[]
  loading: boolean
  error?: string
  onReload: () => void
  onItemView: (id: number) => void
  onItemEdit: (id: number) => void
}

const EMPTY_ITEMS: Item[] = []
const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

function CalendarPeriodCard({
  label,
  items,
  onSelect,
}: {
  label: string
  items: Item[]
  onSelect: () => void
}) {
  let cover: string | null = null
  for (const item of items) {
    cover = item.thumbnail_url || getGalleryImageUrl(item, 200)
    if (cover) break
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group bg-card border-border focus-visible:ring-ring relative isolate flex min-h-24 cursor-pointer items-end overflow-hidden rounded-xl border p-3 text-left focus-visible:ring-2 sm:min-h-36"
    >
      {cover && (
        <>
          <ThingImage
            src={cover}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, 240px"
            className="-z-20 object-cover transition-transform group-hover:scale-105 motion-reduce:transition-none"
          />
          <span className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 to-transparent" />
        </>
      )}
      <span className={cn('flex flex-col gap-0.5', cover && 'text-white')}>
        <span className="text-base font-medium">{label}</span>
        <span className={cn('text-xs', cover ? 'text-white/90' : 'text-muted-foreground')}>
          {items.length} 件物品
        </span>
      </span>
    </button>
  )
}

export default function ThingCalendar({
  items,
  loading,
  error,
  onReload,
  onItemView,
  onItemEdit,
}: ThingCalendarProps) {
  const [mode, setMode] = useState<CalendarMode>('year')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const calendar = useMemo(() => groupCalendarItems(items), [items])

  if (error) {
    return (
      <div className="space-y-3 py-10 text-center">
        <p role="alert" className="text-muted-foreground text-sm">
          加载日历失败：{error}
        </p>
        <Button variant="outline" onClick={onReload}>
          重试
        </Button>
      </div>
    )
  }

  if (loading || !calendar.newest) {
    return (
      <p role="status" className="text-muted-foreground py-10 text-center text-sm">
        {loading ? '正在加载添加记录…' : '当前没有可按添加日期查看的物品'}
      </p>
    )
  }

  const date = selectedDate ?? calendar.newest
  const yearKeys = [...calendar.years.keys()].sort().reverse()
  const yearStart = startOfYear(date)
  const monthStart = startOfMonth(date)
  const monthKey = calendarMonthKey(date)
  const dayKey = calendarDayKey(date)
  const dayItems = calendar.days.get(dayKey) ?? EMPTY_ITEMS
  const weekdayOffset = (monthStart.getDay() + 6) % 7

  const selectMonth = (month: Date) => {
    const monthItems = calendar.months.get(calendarMonthKey(month))
    setSelectedDate(itemAddedDate(monthItems?.[0]?.created_at) ?? month)
    setMode('day')
  }

  const movePeriod = (offset: number) => {
    if (mode === 'month') {
      setSelectedDate(addYears(yearStart, offset))
    } else {
      selectMonth(addMonths(monthStart, offset))
    }
  }

  return (
    <section aria-label="按添加日期浏览" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-medium">
          <CalendarDays className="text-muted-foreground size-4" aria-hidden="true" />
          按添加日期
        </h2>
        <Tabs value={mode} onValueChange={value => setMode(value as CalendarMode)}>
          <TabsList aria-label="添加日期粒度">
            <TabsTrigger value="year">年</TabsTrigger>
            <TabsTrigger value="month">月</TabsTrigger>
            <TabsTrigger value="day">日</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {mode === 'year' ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {yearKeys.map(year => (
            <CalendarPeriodCard
              key={year}
              label={`${year}年`}
              items={calendar.years.get(year) ?? EMPTY_ITEMS}
              onSelect={() => {
                const yearItems = calendar.years.get(year)
                setSelectedDate(itemAddedDate(yearItems?.[0]?.created_at) ?? parseISO(year))
                setMode('month')
              }}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={mode === 'month' ? '上一年' : '上个月'}
              onClick={() => movePeriod(-1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <h3 className="text-base font-medium" aria-live="polite">
              {format(date, mode === 'month' ? 'yyyy年' : 'yyyy年M月')}
            </h3>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={mode === 'month' ? '下一年' : '下个月'}
              onClick={() => movePeriod(1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>

          {mode === 'month' ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
              {Array.from({ length: 12 }, (_, index) => {
                const month = addMonths(yearStart, index)
                return (
                  <CalendarPeriodCard
                    key={calendarMonthKey(month)}
                    label={format(month, 'M月')}
                    items={calendar.months.get(calendarMonthKey(month)) ?? EMPTY_ITEMS}
                    onSelect={() => selectMonth(month)}
                  />
                )
              })}
            </div>
          ) : (
            <>
              <div className="border-border grid grid-cols-7 gap-1 rounded-xl border p-2 sm:p-3">
                {WEEKDAYS.map(day => (
                  <span key={day} className="text-muted-foreground py-1 text-center text-xs">
                    周{day}
                  </span>
                ))}
                {Array.from({ length: weekdayOffset }, (_, index) => (
                  <span key={`blank-${index}`} aria-hidden="true" />
                ))}
                {Array.from({ length: getDaysInMonth(date) }, (_, index) => {
                  const day = new Date(date.getFullYear(), date.getMonth(), index + 1)
                  const key = calendarDayKey(day)
                  const count = calendar.days.get(key)?.length ?? 0
                  const active = key === dayKey
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      aria-current={isToday(day) ? 'date' : undefined}
                      aria-label={`${format(day, 'M月d日')}，${count} 件物品`}
                      className={cn(
                        'focus-visible:ring-ring flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md text-sm focus-visible:ring-2',
                        active ? 'bg-primary text-primary-foreground' : 'hover:bg-accent',
                        !active && !count && 'text-muted-foreground'
                      )}
                      onClick={() => setSelectedDate(day)}
                    >
                      {day.getDate()}
                      <span className="text-[10px] leading-3 tabular-nums" aria-hidden="true">
                        {count > 0 ? count : '\u00a0'}
                      </span>
                    </button>
                  )
                })}
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium" aria-live="polite">
                  {format(date, 'M月d日')} · {dayItems.length} 件物品
                </h4>
                {dayItems.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {dayItems.map(item => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        onView={() => onItemView(item.id)}
                        onEdit={() => onItemEdit(item.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground py-4 text-sm">当天没有添加物品</p>
                )}
              </div>
            </>
          )}
        </>
      )}

      {calendar.undated > 0 && (
        <p className="text-muted-foreground text-xs">
          {calendar.undated} 件物品未记录添加日期，可在列表中查看。
        </p>
      )}
    </section>
  )
}
