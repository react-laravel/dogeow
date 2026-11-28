/** 节日（公历与农历）的皮肤定义与匹配规则 */

import type { FestivalSkin } from './festivals'
import { isLunar } from './lunar'

export type HolidaySkinId =
  | 'default'
  | 'newyear'
  | 'laba'
  | 'xiaonian'
  | 'spring'
  | 'lantern'
  | 'valentine'
  | 'mother'
  | 'children'
  | 'father'
  | 'dragonboat'
  | 'qixi'
  | 'midautumn'
  | 'chongyang'
  | 'national'
  | 'halloween'
  | 'christmas'

export type HolidaySkin = Omit<FestivalSkin, 'theme' | 'group'>

export const HOLIDAY_SKINS: Record<HolidaySkinId, HolidaySkin> = {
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
    windowLabel: '2月14日',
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
    // 白天不挂月亮：浅色横幅，摆上月饼和桂花，等月亮出来
    day: {
      theme: 'midautumn-day',
      dark: false,
      description: '白天先备好月饼和桂花，等月亮出来。',
      hero: {
        background: '#f6ecd6',
        border: '#ecd9b4',
        text: '#3a2a10',
        muted: '#6b5a3a',
        chipBackground: '#fffaf0',
        chipText: '#b5821c',
        chipRing: 'rgba(181,130,28,0.3)',
      },
    },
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
  lantern: {
    id: 'lantern',
    name: '元宵',
    windowLabel: '农历正月十五',
    dark: false,
    eyebrow: '花好月圆',
    title: '元宵快乐',
    description: '赏花灯，猜灯谜，吃一碗热乎乎的元宵。',
    hero: {
      background: '#3b1f4a',
      border: '#4e2c60',
      text: '#fff1dc',
      muted: '#e0c9d8',
      chipBackground: 'rgba(255,200,120,0.16)',
      chipText: '#ffc878',
      chipRing: 'rgba(255,200,120,0.4)',
    },
    swatch: { background: '#3b1f4a', accent: '#ff9a3c', dot: '#ffc878' },
    particles: { kind: 'fireflies', count: 14 },
  },
  qixi: {
    id: 'qixi',
    name: '七夕',
    windowLabel: '农历七月初七',
    dark: false,
    eyebrow: '鹊桥相会',
    title: '七夕快乐',
    description: '银河迢迢，鹊桥一渡，愿有情人终成眷属。',
    hero: {
      background: '#1c2148',
      border: '#2c3263',
      text: '#f3eefc',
      muted: '#c4c0e0',
      chipBackground: 'rgba(255,182,214,0.15)',
      chipText: '#ffb6d6',
      chipRing: 'rgba(255,182,214,0.4)',
    },
    swatch: { background: '#1c2148', accent: '#ff8fc0', dot: '#ffffff' },
    particles: { kind: 'fireflies', count: 16 },
  },
  chongyang: {
    id: 'chongyang',
    name: '重阳',
    windowLabel: '农历九月初九',
    dark: false,
    eyebrow: '九九登高',
    title: '重阳安康',
    description: '登高望远，插一枝茱萸，祝家中长辈安康。',
    hero: {
      background: '#f4e6cf',
      border: '#e9d3ad',
      text: '#4a2a12',
      muted: '#7a5536',
      chipBackground: '#fffaf0',
      chipText: '#b5541c',
      chipRing: 'rgba(181,84,28,0.3)',
    },
    swatch: { background: '#f4e6cf', accent: '#b5541c', dot: '#e2a93a' },
    particles: { kind: 'leaves', count: 10 },
  },
  laba: {
    id: 'laba',
    name: '腊八',
    windowLabel: '农历腊月初八',
    dark: false,
    eyebrow: '腊八节',
    title: '腊八快乐',
    description: '过了腊八就是年，喝一碗腊八粥暖暖身子。',
    hero: {
      background: '#f6ece4',
      border: '#ead8c8',
      text: '#4a1f14',
      muted: '#7a4f40',
      chipBackground: '#ffffff',
      chipText: '#a8432f',
      chipRing: 'rgba(168,67,47,0.3)',
    },
    swatch: { background: '#f6ece4', accent: '#a8432f', dot: '#e2b33c' },
    particles: { kind: 'snow', count: 18, color: '#d8c4b4' },
  },
  xiaonian: {
    id: 'xiaonian',
    name: '小年',
    windowLabel: '农历腊月廿三',
    dark: false,
    eyebrow: '辞灶迎新',
    title: '小年快乐',
    description: '扫尘、祭灶、吃糖瓜，年味一天比一天浓。',
    hero: {
      background: '#8c1d1d',
      border: '#8c1d1d',
      text: '#fff3dc',
      muted: '#f2cfb8',
      chipBackground: 'rgba(255,214,120,0.18)',
      chipText: '#ffd98a',
      chipRing: 'rgba(255,214,120,0.4)',
    },
    swatch: { background: '#8c1d1d', accent: '#ffd98a', dot: '#f6efe6' },
    particles: { kind: 'snow', count: 24 },
  },
  children: {
    id: 'children',
    name: '儿童节',
    windowLabel: '6月1日',
    dark: false,
    eyebrow: 'Happy Children’s Day',
    title: '儿童节快乐',
    description: '今天允许任性一下，做回小朋友。',
    hero: {
      background: '#e4f4ff',
      border: '#c9e6fb',
      text: '#16324a',
      muted: '#4a6278',
      chipBackground: '#ffffff',
      chipText: '#2f86d6',
      chipRing: 'rgba(47,134,214,0.3)',
    },
    swatch: { background: '#e4f4ff', accent: '#ff6b6b', dot: '#ffd23f' },
    particles: { kind: 'confetti', count: 30 },
  },
  national: {
    id: 'national',
    name: '国庆',
    windowLabel: '10月1日 – 10月7日',
    dark: false,
    eyebrow: '国庆假期',
    title: '国庆快乐',
    description: '假期愉快，出门玩记得错峰。',
    hero: {
      background: '#c8102e',
      border: '#c8102e',
      text: '#fff6dc',
      muted: '#ffd9c4',
      chipBackground: 'rgba(255,215,0,0.18)',
      chipText: '#ffd700',
      chipRing: 'rgba(255,215,0,0.45)',
    },
    swatch: { background: '#c8102e', accent: '#ffd700', dot: '#fff6dc' },
    particles: { kind: 'confetti', count: 26 },
  },
  mother: {
    id: 'mother',
    name: '母亲节',
    windowLabel: '5月第二个星期日',
    dark: false,
    eyebrow: 'Happy Mother’s Day',
    title: '母亲节快乐',
    description: '给妈妈打个电话吧，说声谢谢。',
    hero: {
      background: '#fdeaf0',
      border: '#f7d3df',
      text: '#4a1a2c',
      muted: '#7d4d5e',
      chipBackground: '#ffffff',
      chipText: '#d4537e',
      chipRing: 'rgba(212,83,126,0.3)',
    },
    swatch: { background: '#fdeaf0', accent: '#e8729a', dot: '#7fb069' },
    particles: { kind: 'petals', count: 12 },
  },
  father: {
    id: 'father',
    name: '父亲节',
    windowLabel: '6月第三个星期日',
    dark: false,
    eyebrow: 'Happy Father’s Day',
    title: '父亲节快乐',
    description: '那个不太会表达的人，也在等你一句问候。',
    hero: {
      background: '#e6edf5',
      border: '#d0dbe8',
      text: '#1c2a3a',
      muted: '#4f6074',
      chipBackground: '#ffffff',
      chipText: '#2f5a8a',
      chipRing: 'rgba(47,90,138,0.3)',
    },
    swatch: { background: '#e6edf5', accent: '#2f5a8a', dot: '#c9a227' },
  },
}

/** 按一年中的大致顺序，用于设置面板展示 */
export const HOLIDAY_ORDER: HolidaySkinId[] = [
  'default',
  'newyear',
  'laba',
  'xiaonian',
  'spring',
  'lantern',
  'valentine',
  'mother',
  'children',
  'father',
  'dragonboat',
  'qixi',
  'midautumn',
  'chongyang',
  'national',
  'halloween',
  'christmas',
]

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/** 某月第 n 个星期日（母亲节、父亲节） */
function isNthSunday(date: Date, month: number, n: number): boolean {
  return date.getMonth() === month - 1 && date.getDay() === 0 && Math.ceil(date.getDate() / 7) === n
}

function isSolar(date: Date, month: number, from: number, to = from): boolean {
  return date.getMonth() === month - 1 && date.getDate() >= from && date.getDate() <= to
}

/** 按优先级排列：同一天有多个节日时取第一个 */
export const HOLIDAY_MATCHERS: Array<[HolidaySkinId, (date: Date) => boolean]> = [
  // 除夕（次日为正月初一）到正月初七
  ['spring', date => isLunar(date, 1, [1, 2, 3, 4, 5, 6, 7]) || isLunar(addDays(date, 1), 1, [1])],
  ['lantern', date => isLunar(date, 1, [15])],
  ['midautumn', date => isLunar(date, 8, [14, 15, 16])],
  ['newyear', date => isSolar(date, 12, 31) || isSolar(date, 1, 1, 2)],
  ['qixi', date => isLunar(date, 7, [7])],
  ['dragonboat', date => isLunar(date, 5, [5])],
  ['chongyang', date => isLunar(date, 9, [9])],
  ['laba', date => isLunar(date, 12, [8])],
  ['xiaonian', date => isLunar(date, 12, [23])],
  ['national', date => isSolar(date, 10, 1, 7)],
  ['valentine', date => isSolar(date, 2, 14)],
  ['children', date => isSolar(date, 6, 1)],
  ['mother', date => isNthSunday(date, 5, 2)],
  ['father', date => isNthSunday(date, 6, 3)],
  ['halloween', date => isSolar(date, 10, 31)],
  ['christmas', date => isSolar(date, 12, 24, 26)],
]
