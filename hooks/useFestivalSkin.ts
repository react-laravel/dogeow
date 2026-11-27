'use client'

import { useEffect, useState } from 'react'
import {
  FESTIVAL_SKINS,
  resolveFestivalSkin,
  type FestivalSkin,
  type FestivalSkinId,
} from '@/lib/festival/festivals'
import { useFestivalSkinStore } from '@/stores/festivalSkinStore'

/** 挂载后的今天，跨过午夜自动更新；服务端与首帧为 null，避免水合不一致 */
function useToday(): Date | null {
  const [today, setToday] = useState<Date | null>(null)

  useEffect(() => {
    let timer: number
    const tick = () => {
      const now = new Date()
      setToday(now)
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = window.setTimeout(tick, nextMidnight.getTime() - now.getTime() + 1000)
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
  const today = useToday()

  let id: FestivalSkinId = 'default'
  if (today) {
    id = mode === 'manual' ? manualSkin : resolveFestivalSkin(today)
  }

  return {
    skin: FESTIVAL_SKINS[id] ?? FESTIVAL_SKINS.default,
    today,
    effectsEnabled,
    greetingEnabled,
  }
}
