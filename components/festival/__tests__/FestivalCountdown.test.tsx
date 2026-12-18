import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useFestivalSkinStore } from '@/stores/festivalSkinStore'
import { FestivalCountdown } from '../FestivalCountdown'

function renderAt(date: Date) {
  vi.setSystemTime(date)
  render(<FestivalCountdown />)
  act(() => {
    vi.advanceTimersByTime(1)
  })
}

describe('FestivalCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useFestivalSkinStore.setState({ mode: 'auto', manualSkin: 'default', solarTermsEnabled: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the lunar date and counts down to a festival within a week', () => {
    renderAt(new Date(2026, 11, 2, 10))
    expect(screen.getByTestId('festival-countdown')).toHaveTextContent(
      '农历十月廿四 · 距大雪还有 5 天'
    )
  })

  it('says “tomorrow” the day before', () => {
    renderAt(new Date(2026, 11, 6, 10))
    expect(screen.getByTestId('festival-countdown')).toHaveTextContent('明天是大雪')
  })

  it('only shows the lunar date when nothing is coming up', () => {
    renderAt(new Date(2026, 10, 28, 10))
    expect(screen.getByTestId('festival-countdown')).toHaveTextContent(/^农历十月二十$/)
  })

  it('shows Beijing time regardless of the visitor time zone and ticks each minute', () => {
    // UTC 02:05:30 即北京时间 10:05
    renderAt(new Date(Date.UTC(2026, 11, 2, 2, 5, 30)))
    expect(screen.getByTestId('beijing-time')).toHaveTextContent('· 北京时间 10:05')

    act(() => {
      vi.advanceTimersByTime(30_000)
    })
    expect(screen.getByTestId('beijing-time')).toHaveTextContent('北京时间 10:06')
  })
})
