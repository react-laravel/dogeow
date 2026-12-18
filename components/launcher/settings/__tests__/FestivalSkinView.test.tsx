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
    solarTermsEnabled: true,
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

  it('shows a solar term skin and this year’s schedule on a term day', () => {
    vi.setSystemTime(new Date(2026, 11, 22, 10))
    render(<FestivalSkinView />)
    act(() => {
      vi.advanceTimersByTime(1)
    })

    expect(screen.getByRole('status')).toHaveTextContent('今天使用「冬至」皮肤')
    const schedule = screen.getByRole('list', { name: '2026 年二十四节气' })
    expect(schedule.querySelectorAll('li')).toHaveLength(24)
    expect(schedule).toHaveTextContent('冬至12/22')
  })

  it('turns solar term skins off', () => {
    vi.setSystemTime(new Date(2026, 11, 22, 10))
    render(<FestivalSkinView />)
    act(() => {
      vi.advanceTimersByTime(1)
    })

    fireEvent.click(screen.getByRole('checkbox', { name: '切换节气皮肤' }))

    expect(useFestivalSkinStore.getState().solarTermsEnabled).toBe(false)
    expect(screen.getByRole('status')).toHaveTextContent('今天没有节日或节气')
    expect(screen.queryByRole('list', { name: '2026 年二十四节气' })).not.toBeInTheDocument()
  })

  it('lets the user pick a solar term manually', () => {
    render(<FestivalSkinView />)

    fireEvent.click(screen.getByRole('button', { name: '手动选择' }))
    fireEvent.click(screen.getByRole('button', { name: '谷雨' }))

    expect(useFestivalSkinStore.getState().manualSkin).toBe('term-guyu')
  })

  it('toggles effects and greeting', () => {
    render(<FestivalSkinView />)

    fireEvent.click(screen.getByRole('checkbox', { name: '切换节日动效' }))
    fireEvent.click(screen.getByRole('checkbox', { name: '切换首页祝福语' }))

    expect(useFestivalSkinStore.getState().effectsEnabled).toBe(false)
    expect(useFestivalSkinStore.getState().greetingEnabled).toBe(false)
  })

  it('shows the manual pick up front and scrolls it into view', () => {
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    useFestivalSkinStore.setState({ mode: 'manual', manualSkin: 'term-dongzhi' })
    render(<FestivalSkinView />)

    expect(screen.getByRole('status')).toHaveTextContent('当前固定使用「冬至」')
    expect(screen.getByRole('group', { name: '节日' })).toBeInTheDocument()
    expect(scrollIntoView).toHaveBeenCalled()
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole('button', { name: '冬至' }))
  })

  it('marks the default skin as undecorated in manual mode', () => {
    useFestivalSkinStore.setState({ mode: 'manual', manualSkin: 'default' })
    render(<FestivalSkinView />)

    expect(screen.getByRole('status')).toHaveTextContent('当前固定使用「默认」（不装饰）')
  })

  it('resets every festival preference to the defaults', () => {
    useFestivalSkinStore.setState({
      mode: 'manual',
      manualSkin: 'term-guyu',
      effectsEnabled: false,
      greetingEnabled: false,
      solarTermsEnabled: false,
    })

    useFestivalSkinStore.getState().resetToDefaults()

    expect(useFestivalSkinStore.getState()).toMatchObject({
      mode: 'auto',
      manualSkin: 'default',
      effectsEnabled: true,
      greetingEnabled: true,
      solarTermsEnabled: true,
    })
  })
})
