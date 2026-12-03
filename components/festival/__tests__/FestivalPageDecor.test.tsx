import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FestivalHangers, FestivalPageDecor } from '../FestivalPageDecor'

describe('FestivalPageDecor', () => {
  it('renders a non-interactive wash without falling emblems by default', () => {
    const { container } = render(<FestivalPageDecor effects={false} />)
    const decor = container.querySelector('[data-festival-page-decor]')

    expect(decor).toHaveAttribute('aria-hidden')
    expect(decor).toHaveClass('pointer-events-none')
    expect(container.querySelector('.festival-page-wash')).toBeInTheDocument()
    expect(container.querySelectorAll('.festival-particle')).toHaveLength(0)
    expect(container.querySelector('[data-festival-fall]')).toBeNull()
  })

  it('adds falling emblems only when effects are on', () => {
    const { container } = render(<FestivalPageDecor effects />)

    // 飘落层固定在视口上，整屏都有，不随页面顶部的晕染一起滚走
    const layer = container.querySelector('[data-festival-fall]')
    expect(layer).toHaveClass('fixed', 'inset-0', 'pointer-events-none')
    expect(layer?.closest('[data-festival-page-decor]')).toBeNull()

    const falling = container.querySelectorAll('.festival-particle.festival-emblem')
    expect(falling).toHaveLength(16)
    expect((falling[0] as HTMLElement).style.animationDuration).toMatch(/s$/)
  })
})

describe('FestivalHangers', () => {
  it('hangs a row of emblems, trimming the outer ones on phones', () => {
    const { container } = render(<FestivalHangers />)
    const row = container.querySelector('[data-festival-hangers]')
    const hangers = container.querySelectorAll('.festival-swing')

    expect(row).toHaveAttribute('aria-hidden')
    expect(row).toHaveClass('pointer-events-none')
    expect(hangers).toHaveLength(5)
    expect(hangers[0]).toHaveClass('hidden', 'sm:flex')
    expect(hangers[2]).toHaveClass('flex')
    expect(hangers[2].querySelector('.festival-emblem')).toBeInTheDocument()
  })
})
