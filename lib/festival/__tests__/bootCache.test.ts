import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildFestivalBootCache } from '../bootCache'
import { FESTIVAL_BOOT_KEY, FESTIVAL_BOOT_SCRIPT, dayKey } from '../bootScript'
import { FESTIVAL_SKINS } from '../festivals'

const auto = { mode: 'auto' as const, manualSkin: 'default' as const, solarTerms: true }

function runBootScript() {
  new Function(FESTIVAL_BOOT_SCRIPT)()
}

describe('buildFestivalBootCache', () => {
  it('lists upcoming festival and solar term days in auto mode', () => {
    const cache = buildFestivalBootCache(new Date(2026, 10, 28), auto)

    expect(cache.all).toBeUndefined()
    const daxue = FESTIVAL_SKINS['term-daxue'].hero.background
    expect(cache.days?.['2026-12-7']).toEqual([
      'term-daxue',
      ['term-winter', 0, daxue],
      ['term-winter', 0, daxue],
    ])
    expect(cache.days?.['2026-12-25']?.[0]).toBe('christmas')
    expect(cache.days?.['2026-11-28']).toBeUndefined()
  })

  it('leaves solar terms out when they are turned off', () => {
    const cache = buildFestivalBootCache(new Date(2026, 10, 28), { ...auto, solarTerms: false })
    expect(cache.days?.['2026-12-7']).toBeUndefined()
    expect(cache.days?.['2026-12-25']?.[0]).toBe('christmas')
  })

  it('uses one skin for every day in manual mode', () => {
    const cache = buildFestivalBootCache(new Date(2026, 10, 28), {
      ...auto,
      mode: 'manual',
      manualSkin: 'midautumn',
    })
    expect(cache.all?.[0]).toBe('midautumn')
    expect(cache.all?.[1].slice(0, 2)).toEqual(['midautumn-day', 0])
    expect(cache.all?.[2]).toEqual(['midautumn', 1, FESTIVAL_SKINS.midautumn.hero.background])
    expect(
      buildFestivalBootCache(new Date(), { ...auto, mode: 'manual', manualSkin: 'default' })
    ).toEqual({})
  })
})

describe('FESTIVAL_BOOT_SCRIPT', () => {
  afterEach(() => {
    localStorage.clear()
    delete document.body.dataset.festival
    delete document.body.dataset.festivalSkin
    document.body.classList.remove('dark')
    document.body.style.removeProperty('--festival-hero-bg')
  })

  it('applies today’s cached skin to body before React runs', () => {
    const look = ['halloween', 1, '#2a2036']
    localStorage.setItem(
      FESTIVAL_BOOT_KEY,
      JSON.stringify({ days: { [dayKey(new Date())]: ['halloween', look, look] } })
    )
    runBootScript()

    expect(document.body).toHaveAttribute('data-festival', 'halloween')
    expect(document.body).toHaveAttribute('data-festival-skin', 'halloween')
    expect(document.body).toHaveClass('dark')
    expect(document.body.style.getPropertyValue('--festival-hero-bg')).toBe('#2a2036')
  })

  it('does nothing on a day without a skin or with a broken cache', () => {
    localStorage.setItem(FESTIVAL_BOOT_KEY, JSON.stringify({ days: {} }))
    runBootScript()
    expect(document.body).not.toHaveAttribute('data-festival')

    // 旧版缓存（每天一个 [主题, 深色, 底色]）直接跳过，白天和夜里都要跳过
    vi.useFakeTimers()
    for (const hour of [12, 20]) {
      vi.setSystemTime(new Date(2026, 11, 25, hour))
      localStorage.setItem(
        FESTIVAL_BOOT_KEY,
        JSON.stringify({ days: { [dayKey(new Date())]: ['christmas', 0, '#1d4a34'] } })
      )
      runBootScript()
      expect(document.body).not.toHaveAttribute('data-festival')
    }
    vi.useRealTimers()

    localStorage.setItem(FESTIVAL_BOOT_KEY, '{not json')
    expect(runBootScript).not.toThrow()
    expect(document.body).not.toHaveAttribute('data-festival')
  })

  it('uses the night look between 18:00 and 6:00', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 25, 20))
    localStorage.setItem(
      FESTIVAL_BOOT_KEY,
      JSON.stringify({
        all: ['midautumn', ['midautumn-day', 0, '#f6ecd6'], ['midautumn', 1, '#1f2648']],
      })
    )
    runBootScript()
    vi.useRealTimers()

    expect(document.body).toHaveAttribute('data-festival', 'midautumn')
    expect(document.body).toHaveClass('dark')
  })
})
