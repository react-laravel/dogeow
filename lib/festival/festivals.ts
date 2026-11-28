/**
 * 节日皮肤：定义与按日期自动匹配。
 * 农历节日用浏览器内置的 Intl 中国农历换算，节气按太阳黄经计算，都无需维护年份日期表。
 */

import {
  SOLAR_TERMS,
  getSolarTerm,
  type SolarTerm,
  type SolarTermKey,
  type SolarTermSeason,
} from './solarTerms'
import { SOLAR_TERM_LOOKS, type FestivalParticleSpec, type SolarTermLook } from './solarTermLooks'
import { HOLIDAY_MATCHERS, HOLIDAY_ORDER, HOLIDAY_SKINS, type HolidaySkinId } from './holidays'

export { getLunarDate, formatLunarDate } from './lunar'

/** 按一年中的顺序，用于设置面板展示 */
export const FESTIVAL_SKIN_ORDER: HolidaySkinId[] = HOLIDAY_ORDER

export type { HolidaySkinId } from './holidays'

export type SolarTermSkinId = `term-${SolarTermKey}`

export type FestivalSkinId = HolidaySkinId | SolarTermSkinId

export interface FestivalSkin {
  id: FestivalSkinId
  /** 配色与装饰主题，对应 body 上的 data-festival；节气按季节共用四套 */
  theme: string
  group: 'holiday' | 'solarTerm'
  name: string
  /** 自动启用的日期区间，用于展示 */
  windowLabel: string
  /** 整个首页切换为深色 */
  dark: boolean
  eyebrow: string
  title: string
  description: string
  hero: {
    background: string
    border: string
    text: string
    muted: string
    chipBackground: string
    chipText: string
    chipRing: string
  }
  /** 设置面板里的色块预览 */
  swatch: { background: string; accent: string; dot: string }
  /** 节气的三候 */
  hou?: string
  /** 横幅飘落效果；未设置时按 theme 使用节日自带的效果 */
  particles?: FestivalParticleSpec
  /** 白天（6–18 点）覆盖的字段，例如中秋白天不挂月亮 */
  day?: TimeOfDayOverride
  /** 夜里（18–6 点）覆盖的字段，例如节气横幅换成夜色 */
  night?: TimeOfDayOverride
  /** 当前是否按夜里显示，由 applyTimeOfDay 写入 */
  isNight?: boolean
}

export type TimeOfDayOverride = Partial<
  Pick<FestivalSkin, 'theme' | 'dark' | 'hero' | 'description'>
>

/** 18 点到次日 6 点算夜里 */
export function isNightTime(date: Date): boolean {
  const hour = date.getHours()
  return hour >= 18 || hour < 6
}

/** 按白天或夜里取皮肤的最终样子 */
export function applyTimeOfDay(skin: FestivalSkin, night: boolean): FestivalSkin {
  const override = night ? skin.night : skin.day
  return { ...skin, ...override, isNight: night }
}

const SEASON_NAMES: Record<SolarTermSeason, string> = {
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
}

/** 节气横幅：每个节气用自己的底色，胶囊与边框由底色和强调色推出 */
function lookToStyle(look: SolarTermLook): Pick<FestivalSkin, 'hero' | 'swatch'> {
  const { background, text, muted, accent, dark } = look
  return {
    hero: {
      background,
      border: dark
        ? `color-mix(in oklab, ${background} 82%, #ffffff)`
        : `color-mix(in oklab, ${background} 88%, ${text})`,
      text,
      muted,
      chipBackground: dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.75)',
      chipText: accent,
      chipRing: `color-mix(in oklab, ${accent} 40%, transparent)`,
    },
    swatch: { background, accent, dot: dark ? '#ffffff' : muted },
  }
}

/** 浅色节气横幅的夜间版本：底色压暗成夜空，文字转浅 */
function lookToNight(look: SolarTermLook): TimeOfDayOverride | undefined {
  if (look.dark) return undefined
  const background = `color-mix(in oklab, ${look.background} 18%, #101a2c)`
  return {
    hero: {
      background,
      border: `color-mix(in oklab, ${look.background} 30%, #101a2c)`,
      text: '#f2f4f8',
      muted: '#b8c2d2',
      chipBackground: 'rgba(255,255,255,0.12)',
      chipText: '#ffe9a8',
      chipRing: 'rgba(255,233,168,0.35)',
    },
  }
}

export function solarTermSkinId(term: SolarTerm): SolarTermSkinId {
  return `term-${term.key}`
}

function createSolarTermSkin(term: SolarTerm): FestivalSkin {
  const [month, day] = term.usual
  return {
    id: solarTermSkinId(term),
    theme: `term-${term.season}`,
    group: 'solarTerm',
    name: term.name,
    windowLabel: `节气当天（约${month}月${day}日）`,
    dark: false,
    eyebrow: `二十四节气 · ${SEASON_NAMES[term.season]}`,
    title: term.name,
    description: term.line,
    hou: term.hou.join('，'),
    particles: SOLAR_TERM_LOOKS[term.key].particles,
    night: lookToNight(SOLAR_TERM_LOOKS[term.key]),
    ...lookToStyle(SOLAR_TERM_LOOKS[term.key]),
  }
}

export const FESTIVAL_SKINS = {
  ...Object.fromEntries(
    Object.entries(HOLIDAY_SKINS).map(([id, skin]) => [
      id,
      { ...skin, theme: id, group: 'holiday' as const } satisfies FestivalSkin,
    ])
  ),
  ...Object.fromEntries(
    SOLAR_TERMS.map(term => [solarTermSkinId(term), createSolarTermSkin(term)])
  ),
} as Record<FestivalSkinId, FestivalSkin>

/** 节气按公历顺序（小寒 → 冬至），用于设置面板展示 */
export const SOLAR_TERM_SKIN_ORDER: SolarTermSkinId[] = SOLAR_TERMS.map(solarTermSkinId)

/**
 * 某天（按本地时间）应使用的皮肤：节日优先，其次是当天交节的节气，都没有时返回 default。
 * solarTerms 为 false 时不自动切换节气皮肤。
 */
export function resolveFestivalSkin(
  date: Date,
  { solarTerms = true }: { solarTerms?: boolean } = {}
): FestivalSkinId {
  const holiday = HOLIDAY_MATCHERS.find(([, matches]) => matches(date))?.[0]
  if (holiday) return holiday
  const term = solarTerms ? getSolarTerm(date) : null
  return term ? solarTermSkinId(term) : 'default'
}

export interface UpcomingFestival {
  skin: FestivalSkin
  date: Date
  /** 距今天数，至少为 1 */
  days: number
}

/** 今天之后 withinDays 天内最近的节日或节气（不含今天）；没有时返回 null */
export function findUpcomingFestival(
  today: Date,
  withinDays: number,
  options: { solarTerms?: boolean } = {}
): UpcomingFestival | null {
  for (let days = 1; days <= withinDays; days++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days)
    const id = resolveFestivalSkin(date, options)
    if (id !== 'default') return { skin: FESTIVAL_SKINS[id], date, days }
  }
  return null
}
