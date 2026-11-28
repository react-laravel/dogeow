import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { useFestivalMotionPause } from '../useFestivalMotionPause'

function setHidden(hidden: boolean) {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('useFestivalMotionPause', () => {
  afterEach(() => {
    setHidden(false)
  })

  it('pauses festival animations while the page is in the background', () => {
    const { unmount } = renderHook(() => useFestivalMotionPause())
    expect(document.body).not.toHaveAttribute('data-festival-paused')

    setHidden(true)
    expect(document.body).toHaveAttribute('data-festival-paused')

    setHidden(false)
    expect(document.body).not.toHaveAttribute('data-festival-paused')

    setHidden(true)
    unmount()
    expect(document.body).not.toHaveAttribute('data-festival-paused')
  })

  it('pauses on low battery when not charging', async () => {
    const battery = Object.assign(new EventTarget(), { charging: false, level: 0.15 })
    Object.defineProperty(navigator, 'getBattery', {
      configurable: true,
      value: () => Promise.resolve(battery),
    })
    const { unmount } = renderHook(() => useFestivalMotionPause())
    await Promise.resolve()
    await Promise.resolve()
    expect(document.body).toHaveAttribute('data-festival-paused')

    battery.charging = true
    battery.dispatchEvent(new Event('chargingchange'))
    expect(document.body).not.toHaveAttribute('data-festival-paused')

    unmount()
    Reflect.deleteProperty(navigator, 'getBattery')
  })
})
