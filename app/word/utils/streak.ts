import { format, subDays } from 'date-fns'
import type { CalendarDay } from '../types'

/**
 * 计算连续打卡天数：从今天往前数；今天还没打卡时从昨天开始数，
 * 这样白天还没学习时连续记录不会显示为 0。
 */
export function getCheckInStreak(days: CalendarDay[], today: Date = new Date()): number {
  const checked = new Set(days.filter(day => day.checked).map(day => day.date))
  const key = (date: Date) => format(date, 'yyyy-MM-dd')
  let cursor = checked.has(key(today)) ? today : subDays(today, 1)
  let streak = 0
  while (checked.has(key(cursor))) {
    streak += 1
    cursor = subDays(cursor, 1)
  }
  return streak
}

/** 进度百分比：不足 10% 时保留一位小数，避免刚开始学习时一直显示 0% */
export function formatProgressPercent(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0%'
  if (value < 10) return `${Number(value.toFixed(1))}%`
  return `${Math.round(value)}%`
}
