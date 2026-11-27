import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useFestivalSkinStore } from '@/stores/festivalSkinStore'
import { FestivalSkinView } from '../FestivalSkinView'

function resetStore() {
  useFestivalSkinStore.setState({
    mode: 'auto',
    manualSkin: 'default',
    effectsEnabled: true,
    greetingEnabled: true,
  })
}

describe('FestivalSkinView', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetStore()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows today’s festival in auto mode', () => {
    vi.setSystemTime(new Date(2026, 11, 25, 10))
    render(<FestivalSkinView />)
    act(() => {
      vi.advanceTimersByTime(1)
    })

    expect(screen.getByRole('button', { name: '跟随节日' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('今天使用「圣诞节」皮肤')
  })

  it('says no festival applies on an ordinary day', () => {
    vi.setSystemTime(new Date(2026, 10, 27, 10))
    render(<FestivalSkinView />)
    act(() => {
      vi.advanceTimersByTime(1)
    })

    expect(screen.getByRole('status')).toHaveTextContent('今天没有节日')
  })

  it('lets the user pick a skin manually', () => {
    render(<FestivalSkinView />)

    fireEvent.click(screen.getByRole('button', { name: '手动选择' }))
    fireEvent.click(screen.getByRole('button', { name: /中秋/ }))

    expect(useFestivalSkinStore.getState().mode).toBe('manual')
    expect(useFestivalSkinStore.getState().manualSkin).toBe('midautumn')
    expect(screen.getByRole('button', { name: /中秋/ })).toHaveAttribute('aria-pressed', 'true')
  })

  it('toggles effects and greeting', () => {
    render(<FestivalSkinView />)

    fireEvent.click(screen.getByRole('checkbox', { name: '切换节日动效' }))
    fireEvent.click(screen.getByRole('checkbox', { name: '切换首页祝福语' }))

    expect(useFestivalSkinStore.getState().effectsEnabled).toBe(false)
    expect(useFestivalSkinStore.getState().greetingEnabled).toBe(false)
  })
})
