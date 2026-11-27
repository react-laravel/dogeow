import { describe, expect, it } from 'vitest'
import { getLunarDate, resolveFestivalSkin } from '../festivals'

const day = (year: number, month: number, date: number) => new Date(year, month - 1, date)

describe('resolveFestivalSkin', () => {
  it('matches solar-calendar festivals inclusive of their windows', () => {
    expect(resolveFestivalSkin(day(2026, 12, 24))).toBe('christmas')
    expect(resolveFestivalSkin(day(2026, 12, 26))).toBe('christmas')
    expect(resolveFestivalSkin(day(2026, 12, 31))).toBe('newyear')
    expect(resolveFestivalSkin(day(2027, 1, 2))).toBe('newyear')
    expect(resolveFestivalSkin(day(2027, 2, 14))).toBe('valentine')
    expect(resolveFestivalSkin(day(2026, 10, 31))).toBe('halloween')
  })

  it('returns default just outside the windows', () => {
    expect(resolveFestivalSkin(day(2026, 11, 27))).toBe('default')
    expect(resolveFestivalSkin(day(2026, 12, 23))).toBe('default')
    expect(resolveFestivalSkin(day(2026, 12, 27))).toBe('default')
    expect(resolveFestivalSkin(day(2027, 1, 3))).toBe('default')
  })

  it('covers Spring Festival from lunar new year eve to the seventh day', () => {
    // 2026 年正月初一为 2 月 17 日
    expect(resolveFestivalSkin(day(2026, 2, 15))).toBe('default')
    expect(resolveFestivalSkin(day(2026, 2, 16))).toBe('spring')
    expect(resolveFestivalSkin(day(2026, 2, 23))).toBe('spring')
    expect(resolveFestivalSkin(day(2026, 2, 24))).toBe('default')
  })

  it('matches lunar festivals', () => {
    expect(resolveFestivalSkin(day(2026, 6, 19))).toBe('dragonboat')
    expect(resolveFestivalSkin(day(2026, 8, 19))).toBe('valentine')
    expect(resolveFestivalSkin(day(2026, 9, 24))).toBe('midautumn')
    expect(resolveFestivalSkin(day(2026, 9, 26))).toBe('midautumn')
    expect(resolveFestivalSkin(day(2026, 9, 27))).toBe('default')
  })

  it('prefers Spring Festival when it overlaps another festival', () => {
    // 2029 年正月初二为 2 月 14 日
    expect(resolveFestivalSkin(day(2029, 2, 14))).toBe('spring')
  })
})

describe('getLunarDate', () => {
  it('flags leap months so they never match a festival', () => {
    // 2025 年闰六月初一为 7 月 25 日
    expect(getLunarDate(day(2025, 7, 25))).toEqual({ month: 6, day: 1, leap: true })
  })
})
