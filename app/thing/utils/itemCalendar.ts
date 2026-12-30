import { format, parseISO } from 'date-fns'
import type { Item } from '../types'

export const calendarYearKey = (date: Date) => format(date, 'yyyy')
export const calendarMonthKey = (date: Date) => format(date, 'yyyy-MM')
export const calendarDayKey = (date: Date) => format(date, 'yyyy-MM-dd')

export function itemAddedDate(value: string | null | undefined): Date | null {
  if (!value) return null
  // Rust sends Unix seconds with fractional precision. Laravel sends ISO dates.
  const date = /^\d{9,11}(\.\d+)?$/.test(value) ? new Date(Number(value) * 1000) : parseISO(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function groupCalendarItems(items: Item[]) {
  const years = new Map<string, Item[]>()
  const months = new Map<string, Item[]>()
  const days = new Map<string, Item[]>()
  let newest: Date | null = null
  let undated = 0

  for (const item of items) {
    const date = itemAddedDate(item.created_at)
    if (!date) {
      undated++
      continue
    }

    if (!newest || date > newest) newest = date
    for (const [groups, key] of [
      [years, calendarYearKey(date)],
      [months, calendarMonthKey(date)],
      [days, calendarDayKey(date)],
    ] as const) {
      const group = groups.get(key)
      if (group) group.push(item)
      else groups.set(key, [item])
    }
  }

  return { years, months, days, newest, undated }
}
