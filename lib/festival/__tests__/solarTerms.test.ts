import { describe, expect, it } from 'vitest'
import { SOLAR_TERMS, getSolarTerm, getSolarTermDates, sunLongitude } from '../solarTerms'

const day = (year: number, month: number, date: number) => new Date(year, month - 1, date)

describe('solar terms', () => {
  it('defines 24 terms 15° apart, grouped into four seasons', () => {
    expect(SOLAR_TERMS).toHaveLength(24)
    expect(SOLAR_TERMS.map(term => term.longitude)).toEqual(
      Array.from({ length: 24 }, (_, i) => (285 + i * 15) % 360)
    )
    expect(SOLAR_TERMS.find(term => term.name === '立春')?.season).toBe('spring')
    expect(SOLAR_TERMS.find(term => term.name === '大暑')?.season).toBe('summer')
    expect(SOLAR_TERMS.find(term => term.name === '霜降')?.season).toBe('autumn')
    expect(SOLAR_TERMS.find(term => term.name === '大寒')?.season).toBe('winter')
  })

  it('puts the sun near 0° at the March equinox', () => {
    // 2026 年春分：3 月 20 日 22:46（北京时间）
    const longitude = sunLongitude(Date.UTC(2026, 2, 20, 14, 46))
    expect(Math.min(longitude, 360 - longitude)).toBeLessThan(0.05)
  })

  it('matches published dates, including ones that move between years', () => {
    expect(getSolarTerm(day(2025, 2, 3))?.name).toBe('立春')
    expect(getSolarTerm(day(2026, 2, 4))?.name).toBe('立春')
    expect(getSolarTerm(day(2026, 4, 5))?.name).toBe('清明')
    expect(getSolarTerm(day(2026, 7, 23))?.name).toBe('大暑')
    expect(getSolarTerm(day(2025, 12, 21))?.name).toBe('冬至')
    expect(getSolarTerm(day(2026, 12, 22))?.name).toBe('冬至')
    expect(getSolarTerm(day(2027, 3, 6))?.name).toBe('惊蛰')
  })

  it('returns null between terms', () => {
    expect(getSolarTerm(day(2026, 11, 28))).toBeNull()
    expect(getSolarTerm(day(2026, 12, 21))).toBeNull()
  })

  it('lists all 24 terms of a year in calendar order', () => {
    const dates = getSolarTermDates(2026)
    expect(dates.map(({ term }) => term.name)).toEqual(SOLAR_TERMS.map(term => term.name))
    expect(dates[0].date).toEqual(day(2026, 1, 5))
  })
})
