import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { FESTIVAL_SKINS } from '@/lib/festival/festivals'
import { FESTIVAL_SURPRISE_KEY, FestivalSurprise } from '../FestivalSurprise'

const christmas = new Date(2026, 11, 25, 10)

function renderSurprise(effects = true) {
  const view = render(
    <FestivalSurprise skin={FESTIVAL_SKINS.christmas} today={christmas} effects={effects} />
  )
  act(() => {
    vi.advanceTimersByTime(1)
  })
  return view
}

describe('FestivalSurprise', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('plays once on the first visit of the day, then goes away', () => {
    renderSurprise()
    expect(screen.getByTestId('festival-surprise').children).toHaveLength(40)
    expect(localStorage.getItem(FESTIVAL_SURPRISE_KEY)).toBe('2026-12-25:christmas')

    act(() => {
      vi.advanceTimersByTime(7000)
    })
    expect(screen.queryByTestId('festival-surprise')).not.toBeInTheDocument()
  })

  it('does not play again the same day', () => {
    localStorage.setItem(FESTIVAL_SURPRISE_KEY, '2026-12-25:christmas')
    renderSurprise()
    expect(screen.queryByTestId('festival-surprise')).not.toBeInTheDocument()
  })

  it('stays quiet when effects are off', () => {
    renderSurprise(false)
    expect(screen.queryByTestId('festival-surprise')).not.toBeInTheDocument()
    expect(localStorage.getItem(FESTIVAL_SURPRISE_KEY)).toBeNull()
  })
})
