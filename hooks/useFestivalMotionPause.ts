'use client'

import { useEffect } from 'react'

interface BatteryLike extends EventTarget {
  charging: boolean
  level: number
}

/** 电量不高于这个比例且没在充电时，算低电量 */
const LOW_BATTERY_LEVEL = 0.2

/**
 * 页面切到后台或手机低电量时，给 body 加 data-festival-paused，
 * CSS 据此暂停飘落、闪烁等节日动画（见 globals.css）。
 */
export function useFestivalMotionPause(): void {
  useEffect(() => {
    const body = document.body
    let lowBattery = false
    let battery: BatteryLike | null = null
    let disposed = false

    const update = () => {
      if (document.hidden || lowBattery) body.dataset.festivalPaused = ''
      else delete body.dataset.festivalPaused
    }
    const checkBattery = () => {
      lowBattery = !!battery && !battery.charging && battery.level <= LOW_BATTERY_LEVEL
      update()
    }

    document.addEventListener('visibilitychange', update)
    update()

    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryLike> }
    nav
      .getBattery?.()
      .then(result => {
        if (disposed) return
        battery = result
        battery.addEventListener('levelchange', checkBattery)
        battery.addEventListener('chargingchange', checkBattery)
        checkBattery()
      })
      .catch(() => {
        // 不支持电池接口时只按页面可见性暂停
      })

    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', update)
      battery?.removeEventListener('levelchange', checkBattery)
      battery?.removeEventListener('chargingchange', checkBattery)
      delete body.dataset.festivalPaused
    }
  }, [])
}
