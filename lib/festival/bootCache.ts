import {
  dayKey,
  type FestivalBootCache,
  type FestivalBootEntry,
  type FestivalBootLook,
} from './bootScript'
import {
  FESTIVAL_SKINS,
  applyTimeOfDay,
  resolveFestivalSkin,
  type FestivalSkin,
  type FestivalSkinId,
} from './festivals'

/** 预先算好的天数：两个月内不打开网站，下次首屏也不会闪 */
const BOOT_DAYS = 62

function toLook(skin: FestivalSkin): FestivalBootLook {
  return [skin.theme, skin.dark ? 1 : 0, skin.hero.background]
}

function toEntry(skin: FestivalSkin): FestivalBootEntry {
  return [skin.id, toLook(applyTimeOfDay(skin, false)), toLook(applyTimeOfDay(skin, true))]
}

interface BootCacheOptions {
  mode: 'auto' | 'manual'
  manualSkin: FestivalSkinId
  solarTerms: boolean
}

/** 按当前设置生成首屏用的皮肤缓存 */
export function buildFestivalBootCache(
  from: Date,
  { mode, manualSkin, solarTerms }: BootCacheOptions
): FestivalBootCache {
  if (mode === 'manual') {
    const skin = FESTIVAL_SKINS[manualSkin]
    return skin && skin.id !== 'default' ? { all: toEntry(skin) } : {}
  }

  const days: Record<string, FestivalBootEntry> = {}
  for (let i = 0; i < BOOT_DAYS; i++) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i)
    const id = resolveFestivalSkin(date, { solarTerms })
    if (id !== 'default') days[dayKey(date)] = toEntry(FESTIVAL_SKINS[id])
  }
  return { days }
}
