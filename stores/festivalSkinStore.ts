import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FestivalSkinId } from '@/lib/festival/festivals'

/** auto：节日当天自动切换；manual：固定使用手动选择的皮肤 */
export type FestivalSkinMode = 'auto' | 'manual'

interface FestivalSkinState {
  mode: FestivalSkinMode
  manualSkin: FestivalSkinId
  effectsEnabled: boolean
  greetingEnabled: boolean
  /** 自动模式下是否在节气当天切换节气皮肤 */
  solarTermsEnabled: boolean
  setMode: (mode: FestivalSkinMode) => void
  setManualSkin: (skin: FestivalSkinId) => void
  setEffectsEnabled: (enabled: boolean) => void
  setGreetingEnabled: (enabled: boolean) => void
  setSolarTermsEnabled: (enabled: boolean) => void
}

export const useFestivalSkinStore = create<FestivalSkinState>()(
  persist(
    set => ({
      mode: 'auto',
      manualSkin: 'default',
      effectsEnabled: true,
      greetingEnabled: true,
      solarTermsEnabled: true,
      setMode: mode => set({ mode }),
      setManualSkin: manualSkin => set({ manualSkin }),
      setEffectsEnabled: effectsEnabled => set({ effectsEnabled }),
      setGreetingEnabled: greetingEnabled => set({ greetingEnabled }),
      setSolarTermsEnabled: solarTermsEnabled => set({ solarTermsEnabled }),
    }),
    { name: 'festival-skin-storage' }
  )
)
