/**
 * 节日皮肤：定义与按日期自动匹配。
 * 农历节日用浏览器内置的 Intl 中国农历换算，无需维护年份日期表。
 */

export type FestivalSkinId =
  | 'default'
  | 'newyear'
  | 'spring'
  | 'valentine'
  | 'dragonboat'
  | 'midautumn'
  | 'halloween'
  | 'christmas'

export interface FestivalSkin {
  id: FestivalSkinId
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
}

export const FESTIVAL_SKINS: Record<FestivalSkinId, FestivalSkin> = {
  default: {
    id: 'default',
    name: '默认',
    windowLabel: '平时',
    dark: false,
    eyebrow: '数字后花园',
    title: 'DogeOW',
    description: '一个以自用和测试为主的个人工具平台，欢迎来到我的数字后花园！',
    hero: {
      background: 'transparent',
      border: 'transparent',
      text: 'inherit',
      muted: 'inherit',
      chipBackground: 'transparent',
      chipText: 'inherit',
      chipRing: 'transparent',
    },
    swatch: { background: '#fbfaf7', accent: '#fc9d1c', dot: '#2b2420' },
  },
  newyear: {
    id: 'newyear',
    name: '元旦',
    windowLabel: '12月31日 – 1月2日',
    dark: false,
    eyebrow: 'Happy New Year',
    title: '新年快乐',
    description: '新的一年，愿后花园里的每个小工具都更顺手。',
    hero: {
      background: '#1e2a55',
      border: '#1e2a55',
      text: '#ffffff',
      muted: '#c9cfe6',
      chipBackground: 'rgba(217,162,27,0.18)',
      chipText: '#f3cf6e',
      chipRing: 'rgba(217,162,27,0.4)',
    },
    swatch: { background: '#1e2a55', accent: '#d9a21b', dot: '#ffffff' },
  },
  spring: {
    id: 'spring',
    name: '春节',
    windowLabel: '除夕 – 正月初七',
    dark: false,
    eyebrow: '恭贺新禧',
    title: '新春快乐',
    description: '辞旧迎新，万事顺意。后花园也挂上了灯笼。',
    hero: {
      background: '#b5121b',
      border: '#b5121b',
      text: '#fff3d6',
      muted: '#f8d6bd',
      chipBackground: 'rgba(255,214,120,0.18)',
      chipText: '#ffd98a',
      chipRing: 'rgba(255,214,120,0.45)',
    },
    swatch: { background: '#b5121b', accent: '#ffd98a', dot: '#e2a82b' },
  },
  valentine: {
    id: 'valentine',
    name: '情人节',
    windowLabel: '2月14日 · 七夕',
    dark: false,
    eyebrow: 'Happy Valentine’s Day',
    title: '情人节快乐',
    description: '把喜欢的人和喜欢的事，都收进后花园。',
    hero: {
      background: '#ffe3ea',
      border: '#f7c9d6',
      text: '#5a1530',
      muted: '#83475d',
      chipBackground: '#ffffff',
      chipText: '#b3245a',
      chipRing: 'rgba(214,51,108,0.3)',
    },
    swatch: { background: '#ffe3ea', accent: '#d6336c', dot: '#ff9db5' },
  },
  dragonboat: {
    id: 'dragonboat',
    name: '端午',
    windowLabel: '农历五月初五',
    dark: false,
    eyebrow: '粽叶飘香',
    title: '端午安康',
    description: '艾草挂门前，粽子配咸蛋，愿你安康。',
    hero: {
      background: '#e3f0dd',
      border: '#cfe3c8',
      text: '#173a24',
      muted: '#46664e',
      chipBackground: '#ffffff',
      chipText: '#256a3f',
      chipRing: 'rgba(47,122,75,0.3)',
    },
    swatch: { background: '#e3f0dd', accent: '#2f7a4b', dot: '#c9a227' },
  },
  midautumn: {
    id: 'midautumn',
    name: '中秋',
    windowLabel: '农历八月十四 – 十六',
    dark: true,
    eyebrow: '月圆人团圆',
    title: '中秋快乐',
    description: '今晚的后花园换上了夜色，抬头看看月亮吧。',
    hero: {
      background: '#1f2648',
      border: '#313a69',
      text: '#f4efe2',
      muted: '#c3bfd4',
      chipBackground: 'rgba(242,193,78,0.16)',
      chipText: '#f2c14e',
      chipRing: 'rgba(242,193,78,0.4)',
    },
    swatch: { background: '#1f2648', accent: '#f7e2a6', dot: '#f2c14e' },
  },
  halloween: {
    id: 'halloween',
    name: '万圣节',
    windowLabel: '10月31日',
    dark: true,
    eyebrow: 'Trick or Treat',
    title: '万圣节快乐',
    description: '不给糖就捣蛋，小心南瓜灯后面的蝙蝠。',
    hero: {
      background: '#2a2036',
      border: '#3a2f48',
      text: '#f5ede3',
      muted: '#c8bbd0',
      chipBackground: 'rgba(255,122,26,0.16)',
      chipText: '#ff9a4d',
      chipRing: 'rgba(255,122,26,0.4)',
    },
    swatch: { background: '#2a2036', accent: '#ff7a1a', dot: '#9b6be0' },
  },
  christmas: {
    id: 'christmas',
    name: '圣诞节',
    windowLabel: '12月24日 – 12月26日',
    dark: false,
    eyebrow: 'Merry Christmas',
    title: '圣诞快乐',
    description: '雪落在后花园，祝你平安喜乐。',
    hero: {
      background: '#1d4a34',
      border: '#1d4a34',
      text: '#fbf7ee',
      muted: '#cfe0d4',
      chipBackground: 'rgba(255,255,255,0.12)',
      chipText: '#ffe3a3',
      chipRing: 'rgba(255,227,163,0.35)',
    },
    swatch: { background: '#1d4a34', accent: '#b8312f', dot: '#ffffff' },
  },
}

/** 按一年中的顺序，用于设置面板展示 */
export const FESTIVAL_SKIN_ORDER: FestivalSkinId[] = [
  'default',
  'newyear',
  'spring',
  'valentine',
  'dragonboat',
  'midautumn',
  'halloween',
  'christmas',
]

interface LunarDate {
  month: number
  day: number
  leap: boolean
}

let lunarFormatter: Intl.DateTimeFormat | null | undefined

function getLunarFormatter(): Intl.DateTimeFormat | null {
  if (lunarFormatter === undefined) {
    try {
      lunarFormatter = new Intl.DateTimeFormat('en-u-ca-chinese', {
        month: 'numeric',
        day: 'numeric',
      })
    } catch {
      lunarFormatter = null
    }
  }
  return lunarFormatter
}

/** 本地日期对应的农历月日；环境不支持农历时返回 null */
export function getLunarDate(date: Date): LunarDate | null {
  const formatter = getLunarFormatter()
  if (!formatter) return null

  const parts = formatter.formatToParts(date)
  const monthPart = parts.find(part => part.type === 'month')?.value ?? ''
  const dayPart = parts.find(part => part.type === 'day')?.value ?? ''
  const month = Number.parseInt(monthPart, 10)
  const day = Number.parseInt(dayPart, 10)
  if (Number.isNaN(month) || Number.isNaN(day)) return null

  return { month, day, leap: /bis|闰/.test(monthPart) }
}

function isLunar(date: Date, month: number, days: number[]): boolean {
  const lunar = getLunarDate(date)
  return !!lunar && !lunar.leap && lunar.month === month && days.includes(lunar.day)
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/** 按优先级排列：区间重叠时取第一个 */
const FESTIVAL_MATCHERS: Array<[FestivalSkinId, (date: Date) => boolean]> = [
  // 除夕（次日为正月初一）到正月初七
  ['spring', date => isLunar(date, 1, [1, 2, 3, 4, 5, 6, 7]) || isLunar(addDays(date, 1), 1, [1])],
  ['midautumn', date => isLunar(date, 8, [14, 15, 16])],
  [
    'newyear',
    date =>
      (date.getMonth() === 11 && date.getDate() === 31) ||
      (date.getMonth() === 0 && date.getDate() <= 2),
  ],
  ['valentine', date => (date.getMonth() === 1 && date.getDate() === 14) || isLunar(date, 7, [7])],
  ['dragonboat', date => isLunar(date, 5, [5])],
  ['halloween', date => date.getMonth() === 9 && date.getDate() === 31],
  ['christmas', date => date.getMonth() === 11 && date.getDate() >= 24 && date.getDate() <= 26],
]

/** 某天（按本地时间）应使用的节日皮肤，没有节日时返回 default */
export function resolveFestivalSkin(date: Date): FestivalSkinId {
  return FESTIVAL_MATCHERS.find(([, matches]) => matches(date))?.[0] ?? 'default'
}
