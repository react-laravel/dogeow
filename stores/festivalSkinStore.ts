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
  /** 恢复为默认设置：跟随节日、开启动效/祝福语/节气 */
  resetToDefaults: () => void
}

export const FESTIVAL_SKIN_DEFAULTS = {
  mode: 'auto' as FestivalSkinMode,
  manualSkin: 'default' as FestivalSkinId,
  effectsEnabled: true,
  greetingEnabled: true,
  solarTermsEnabled: true,
}

export const useFestivalSkinStore = create<FestivalSkinState>()(
  persist(
    set => ({
      ...FESTIVAL_SKIN_DEFAULTS,
      setMode: mode => set({ mode }),
      setManualSkin: manualSkin => set({ manualSkin }),
      setEffectsEnabled: effectsEnabled => set({ effectsEnabled }),
      setGreetingEnabled: greetingEnabled => set({ greetingEnabled }),
      setSolarTermsEnabled: solarTermsEnabled => set({ solarTermsEnabled }),
      resetToDefaults: () => set({ ...FESTIVAL_SKIN_DEFAULTS }),
    }),
    { name: 'festival-skin-storage' }
  )
)
