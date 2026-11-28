import { describe, expect, it } from 'vitest'
import {
  FESTIVAL_SKINS,
  SOLAR_TERM_SKIN_ORDER,
  applyTimeOfDay,
  findUpcomingFestival,
  formatLunarDate,
  getLunarDate,
  isNightTime,
  resolveFestivalSkin,
} from '../festivals'
import { lunarDayName } from '../lunar'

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
    expect(resolveFestivalSkin(day(2026, 8, 19))).toBe('qixi')
    expect(resolveFestivalSkin(day(2026, 9, 24))).toBe('midautumn')
    expect(resolveFestivalSkin(day(2026, 9, 26))).toBe('midautumn')
    expect(resolveFestivalSkin(day(2026, 9, 27))).toBe('default')
  })

  it('prefers Spring Festival when it overlaps another festival', () => {
    // 2029 年正月初二为 2 月 14 日
    expect(resolveFestivalSkin(day(2029, 2, 14))).toBe('spring')
  })
})

describe('more holidays', () => {
  it('matches the newly added lunar holidays', () => {
    expect(resolveFestivalSkin(day(2026, 1, 26))).toBe('laba')
    expect(resolveFestivalSkin(day(2026, 2, 10))).toBe('xiaonian')
    expect(resolveFestivalSkin(day(2026, 3, 3))).toBe('lantern')
    expect(resolveFestivalSkin(day(2026, 10, 18))).toBe('chongyang')
  })

  it('matches the newly added solar-calendar holidays', () => {
    expect(resolveFestivalSkin(day(2026, 6, 1))).toBe('children')
    expect(resolveFestivalSkin(day(2026, 10, 1))).toBe('national')
    expect(resolveFestivalSkin(day(2026, 10, 7))).toBe('national')
    expect(resolveFestivalSkin(day(2026, 10, 8))).not.toBe('national')
    // 5 月第二个星期日、6 月第三个星期日
    expect(resolveFestivalSkin(day(2026, 5, 10))).toBe('mother')
    expect(resolveFestivalSkin(day(2026, 5, 3))).not.toBe('mother')
    expect(resolveFestivalSkin(day(2026, 6, 21))).toBe('father')
  })

  it('keeps 七夕 apart from Valentine’s Day', () => {
    expect(resolveFestivalSkin(day(2027, 2, 14))).toBe('valentine')
    expect(resolveFestivalSkin(day(2027, 8, 8))).toBe('qixi')
    expect(FESTIVAL_SKINS.valentine.windowLabel).toBe('2月14日')
  })

  it('lets holidays win over a solar term on the same day', () => {
    // 2026 年父亲节恰逢夏至，2027 年重阳恰逢寒露
    expect(resolveFestivalSkin(day(2026, 6, 21))).toBe('father')
    expect(resolveFestivalSkin(day(2027, 10, 8))).toBe('chongyang')
  })
})

describe('day and night', () => {
  it('treats 18:00–6:00 as night', () => {
    expect(isNightTime(new Date(2026, 8, 25, 18))).toBe(true)
    expect(isNightTime(new Date(2026, 8, 25, 5, 59))).toBe(true)
    expect(isNightTime(new Date(2026, 8, 25, 6))).toBe(false)
    expect(isNightTime(new Date(2026, 8, 25, 17, 59))).toBe(false)
  })

  it('hangs the mid-autumn moon only at night', () => {
    const daytime = applyTimeOfDay(FESTIVAL_SKINS.midautumn, false)
    const night = applyTimeOfDay(FESTIVAL_SKINS.midautumn, true)
    expect(daytime.theme).toBe('midautumn-day')
    expect(daytime.dark).toBe(false)
    expect(night.theme).toBe('midautumn')
    expect(night.dark).toBe(true)
  })

  it('switches light solar term banners to a night sky', () => {
    const daytime = applyTimeOfDay(FESTIVAL_SKINS['term-qingming'], false)
    const night = applyTimeOfDay(FESTIVAL_SKINS['term-qingming'], true)
    expect(night.hero.background).not.toBe(daytime.hero.background)
    expect(night.hero.text).toBe('#f2f4f8')
    expect(night.isNight).toBe(true)
    // 本来就是夜色的节气不变
    expect(applyTimeOfDay(FESTIVAL_SKINS['term-daxue'], true).hero).toEqual(
      FESTIVAL_SKINS['term-daxue'].hero
    )
  })
})

describe('upcoming and lunar date', () => {
  it('finds the next festival or solar term within the window', () => {
    const upcoming = findUpcomingFestival(day(2026, 11, 28), 9)
    expect(upcoming?.skin.id).toBe('term-daxue')
    expect(upcoming?.days).toBe(9)
    expect(findUpcomingFestival(day(2026, 11, 28), 7)).toBeNull()
    expect(findUpcomingFestival(day(2026, 12, 23), 7)?.skin.id).toBe('christmas')
  })

  it('formats the lunar date in Chinese', () => {
    expect(formatLunarDate(day(2026, 11, 28))).toBe('农历十月二十')
    expect(formatLunarDate(day(2026, 2, 17))).toBe('农历正月初一')
    expect(formatLunarDate(day(2025, 7, 25))).toBe('农历闰六月初一')
    expect([1, 10, 11, 20, 21, 30].map(lunarDayName)).toEqual([
      '初一',
      '初十',
      '十一',
      '二十',
      '廿一',
      '三十',
    ])
  })
})

describe('solar term skins', () => {
  it('switches to the solar term skin on its day', () => {
    expect(resolveFestivalSkin(day(2026, 12, 22))).toBe('term-dongzhi')
    expect(resolveFestivalSkin(day(2026, 4, 5))).toBe('term-qingming')
  })

  it('can turn solar terms off', () => {
    expect(resolveFestivalSkin(day(2026, 12, 22), { solarTerms: false })).toBe('default')
  })

  it('lets a festival win over a solar term on the same day', () => {
    // 2018 年 9 月 23 日既是秋分，也是农历八月十四
    expect(resolveFestivalSkin(day(2018, 9, 23))).toBe('midautumn')
    expect(resolveFestivalSkin(day(2018, 9, 23), { solarTerms: true })).not.toBe('term-qiufen')
  })

  it('gives every solar term its own banner colour', () => {
    const backgrounds = SOLAR_TERM_SKIN_ORDER.map(id => FESTIVAL_SKINS[id].hero.background)
    expect(new Set(backgrounds).size).toBe(24)
  })

  it('shares one theme per season and carries the three pentads', () => {
    expect(FESTIVAL_SKINS['term-lichun'].theme).toBe('term-spring')
    expect(FESTIVAL_SKINS['term-dongzhi'].theme).toBe('term-winter')
    expect(FESTIVAL_SKINS['term-dongzhi'].hou).toBe('蚯蚓结，麋角解，水泉动')
    expect(FESTIVAL_SKINS.christmas.theme).toBe('christmas')
  })
})

describe('getLunarDate', () => {
  it('flags leap months so they never match a festival', () => {
    // 2025 年闰六月初一为 7 月 25 日
    expect(getLunarDate(day(2025, 7, 25))).toEqual({ month: 6, day: 1, leap: true })
  })
})
