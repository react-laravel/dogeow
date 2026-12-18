import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FESTIVAL_SKINS } from '@/lib/festival/festivals'
import { FestivalHero } from '../FestivalHero'

describe('FestivalHero', () => {
  it('shows the festival greeting', () => {
    render(
      <FestivalHero
        skin={FESTIVAL_SKINS.christmas}
        today={new Date(2026, 11, 25)}
        effects
        greeting
      />
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('圣诞快乐')
    expect(screen.getByText('Merry Christmas')).toBeInTheDocument()
  })

  it('keeps the DogeOW title when the greeting is turned off', () => {
    render(
      <FestivalHero
        skin={FESTIVAL_SKINS.christmas}
        today={new Date(2026, 11, 25)}
        effects
        greeting={false}
      />
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('DogeOW')
    expect(screen.queryByText('Merry Christmas')).not.toBeInTheDocument()
  })

  it('renders falling particles only when effects are on', () => {
    const { container, rerender } = render(
      <FestivalHero skin={FESTIVAL_SKINS.christmas} today={null} effects greeting />
    )
    expect(container.querySelectorAll('.festival-particle').length).toBeGreaterThan(0)

    rerender(<FestivalHero skin={FESTIVAL_SKINS.christmas} today={null} effects={false} greeting />)
    expect(container.querySelectorAll('.festival-particle')).toHaveLength(0)
  })

  it('shows next year on New Year’s Eve', () => {
    render(
      <FestivalHero skin={FESTIVAL_SKINS.newyear} today={new Date(2026, 11, 31)} effects greeting />
    )

    expect(screen.getByText('2027')).toBeInTheDocument()
  })

  it('keeps the current year during January', () => {
    render(
      <FestivalHero skin={FESTIVAL_SKINS.newyear} today={new Date(2027, 0, 2)} effects greeting />
    )

    expect(screen.getByText('2027')).toBeInTheDocument()
  })

  it('shows the solar term with its three pentads', () => {
    const { container } = render(
      <FestivalHero
        skin={FESTIVAL_SKINS['term-qingming']}
        today={new Date(2026, 3, 5)}
        effects
        greeting
      />
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('清明')
    expect(screen.getByText('二十四节气 · 春')).toBeInTheDocument()
    // 底部一行：当天农历 · 三候 · 北京时间
    expect(screen.getByTestId('beijing-time').parentElement).toHaveTextContent(
      /^农历二月十八 · 三候：桐始华，田鼠化为鴽，虹始见 · \d{1,2}月\d{1,2}日 \d{2}:\d{2}:\d{2}$/
    )
    expect(container.querySelectorAll('.festival-particle').length).toBeGreaterThan(0)
  })
})
