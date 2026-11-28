'use client'

import { useEffect, useState } from 'react'
import {
  FESTIVAL_SKINS,
  applyTimeOfDay,
  isNightTime,
  resolveFestivalSkin,
  type FestivalSkin,
  type FestivalSkinId,
} from '@/lib/festival/festivals'
import { buildFestivalBootCache } from '@/lib/festival/bootCache'
import { FESTIVAL_BOOT_KEY, dayKey } from '@/lib/festival/bootScript'
import { useFestivalSkinStore } from '@/stores/festivalSkinStore'

/** 一天里需要刷新的时刻：午夜换日期，6 点与 18 点切换白天、夜里 */
const BOUNDARY_HOURS = [6, 18, 24]

function nextBoundary(now: Date): Date {
  const hour = BOUNDARY_HOURS.find(h => h > now.getHours()) ?? 24
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour)
}

/** 挂载后的当前时间，跨过午夜、6 点、18 点时更新；服务端与首帧为 null，避免水合不一致 */
function useToday(): Date | null {
  const [today, setToday] = useState<Date | null>(null)

  useEffect(() => {
    let timer: number
    const tick = () => {
      const now = new Date()
      setToday(now)
      timer = window.setTimeout(tick, nextBoundary(now).getTime() - now.getTime() + 1000)
    }
    timer = window.setTimeout(tick, 0)
    return () => window.clearTimeout(timer)
  }, [])

  return today
}

export interface ActiveFestivalSkin {
  skin: FestivalSkin
  /** 当前日期（挂载前为 null） */
  today: Date | null
  effectsEnabled: boolean
  greetingEnabled: boolean
}

export function useFestivalSkin(): ActiveFestivalSkin {
  const mode = useFestivalSkinStore(state => state.mode)
  const manualSkin = useFestivalSkinStore(state => state.manualSkin)
  const effectsEnabled = useFestivalSkinStore(state => state.effectsEnabled)
  const greetingEnabled = useFestivalSkinStore(state => state.greetingEnabled)
  const solarTermsEnabled = useFestivalSkinStore(state => state.solarTermsEnabled)
  const today = useToday()

  let id: FestivalSkinId = 'default'
  if (today) {
    id =
      mode === 'manual' ? manualSkin : resolveFestivalSkin(today, { solarTerms: solarTermsEnabled })
  }

  const base = FESTIVAL_SKINS[id] ?? FESTIVAL_SKINS.default
  return {
    skin: today ? applyTimeOfDay(base, isNightTime(today)) : base,
    today,
    effectsEnabled,
    greetingEnabled,
  }
}

/**
 * 把皮肤挂到 <body>：全站页面以及挂在 body 下的弹窗、下拉、提示都能拿到节日配色。
 * 深色皮肤（中秋、万圣节）同时给 body 加 .dark，不改动 next-themes 管理的 <html>。
 * 同时刷新首屏缓存，body 开头的内联脚本据此在首次绘制前就挂上皮肤（见 bootScript.ts）。
 */
export function useApplyFestivalSkin({ skin, today }: ActiveFestivalSkin): void {
  const mode = useFestivalSkinStore(state => state.mode)
  const manualSkin = useFestivalSkinStore(state => state.manualSkin)
  const solarTermsEnabled = useFestivalSkinStore(state => state.solarTermsEnabled)
  const { id, theme, dark } = skin
  const heroBackground = skin.hero.background
  const todayKey = today ? dayKey(today) : null
  const ready = todayKey !== null

  useEffect(() => {
    // 挂载前沿用内联脚本挂好的皮肤，不要清掉
    if (!ready) return
    const body = document.body

    if (id === 'default') {
      delete body.dataset.festival
      delete body.dataset.festivalSkin
      body.classList.remove('dark')
      body.style.removeProperty('--festival-hero-bg')
      return
    }

    body.dataset.festival = theme
    body.dataset.festivalSkin = id
    body.classList.toggle('dark', dark)
    body.style.setProperty('--festival-hero-bg', heroBackground)

    return () => {
      delete body.dataset.festival
      delete body.dataset.festivalSkin
      if (dark) body.classList.remove('dark')
      body.style.removeProperty('--festival-hero-bg')
    }
  }, [ready, id, theme, dark, heroBackground])

  useEffect(() => {
    if (!todayKey) return
    const [year, month, date] = todayKey.split('-').map(Number)
    const cache = buildFestivalBootCache(new Date(year, month - 1, date), {
      mode,
      manualSkin,
      solarTerms: solarTermsEnabled,
    })
    try {
      localStorage.setItem(FESTIVAL_BOOT_KEY, JSON.stringify(cache))
    } catch {
      // 隐私模式等无法写入时，只是首屏会晚一点挂上皮肤
    }
  }, [todayKey, mode, manualSkin, solarTermsEnabled])
}
