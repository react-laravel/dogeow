import type { SolarTermKey } from './solarTerms'

export type FestivalParticleKind = 'petals' | 'rain' | 'snow' | 'leaves' | 'fireflies' | 'confetti'

export interface FestivalParticleSpec {
  kind: FestivalParticleKind
  count: number
  color?: string
}

/** 每个节气横幅自己的底色与飘落效果；全站配色仍按季节共用 */
export interface SolarTermLook {
  background: string
  text: string
  muted: string
  accent: string
  /** 横幅为深色底 */
  dark?: boolean
  particles?: FestivalParticleSpec
}

export const SOLAR_TERM_LOOKS: Record<SolarTermKey, SolarTermLook> = {
  // 春
  lichun: {
    background: '#eaf4e4',
    text: '#1f3d2b',
    muted: '#4f6b58',
    accent: '#3f8f5b',
    particles: { kind: 'petals', count: 10 },
  },
  yushui: {
    background: '#e3edf1',
    text: '#1d3442',
    muted: '#4d6573',
    accent: '#3d7a94',
    particles: { kind: 'rain', count: 34, color: '#7fa3b8' },
  },
  jingzhe: {
    background: '#ecebf4',
    text: '#2a2540',
    muted: '#5c5873',
    accent: '#7a5cc0',
    particles: { kind: 'rain', count: 16, color: '#9a93b8' },
  },
  chunfen: {
    background: '#e6f3f6',
    text: '#173a44',
    muted: '#4a6a73',
    accent: '#d9603b',
    particles: { kind: 'petals', count: 14 },
  },
  qingming: {
    background: '#e4efe6',
    text: '#1d3a2a',
    muted: '#4e6858',
    accent: '#4a8a6a',
    particles: { kind: 'rain', count: 22, color: '#8fb3a0' },
  },
  guyu: {
    background: '#f6ecef',
    text: '#43202c',
    muted: '#74505d',
    accent: '#c2456e',
    particles: { kind: 'rain', count: 12, color: '#c9a3b2' },
  },
  // 夏
  lixia: {
    background: '#e2f2dc',
    text: '#183a1c',
    muted: '#4a6a4d',
    accent: '#3b8a3f',
  },
  xiaoman: {
    background: '#f3f1d6',
    text: '#3a3510',
    muted: '#6b6538',
    accent: '#9a8a1c',
  },
  mangzhong: {
    background: '#e0f0e8',
    text: '#143a2c',
    muted: '#46695a',
    accent: '#2f8a64',
    particles: { kind: 'rain', count: 10, color: '#8ac2a8' },
  },
  xiazhi: {
    background: '#fff2cf',
    text: '#4a2a06',
    muted: '#7a5a2c',
    accent: '#e8861a',
  },
  xiaoshu: {
    background: '#dff1ef',
    text: '#143b3a',
    muted: '#46696a',
    accent: '#1f8580',
  },
  dashu: {
    background: '#183634',
    text: '#eef7f2',
    muted: '#b3cdc4',
    accent: '#f3e27a',
    dark: true,
    particles: { kind: 'fireflies', count: 18 },
  },
  // 秋
  liqiu: {
    background: '#eef0dc',
    text: '#2f3416',
    muted: '#626844',
    accent: '#8a9a2c',
    particles: { kind: 'leaves', count: 6 },
  },
  chushu: {
    background: '#f6edd3',
    text: '#43330c',
    muted: '#76653a',
    accent: '#c49a1c',
  },
  bailu: {
    background: '#e8f0f0',
    text: '#1e3434',
    muted: '#506868',
    accent: '#5a9aa8',
  },
  qiufen: {
    background: '#f7e8d2',
    text: '#4a2a12',
    muted: '#7a5536',
    accent: '#d08a1c',
    particles: { kind: 'leaves', count: 10 },
  },
  hanlu: {
    background: '#f4ecd8',
    text: '#3e2c10',
    muted: '#715d3c',
    accent: '#d4a017',
    particles: { kind: 'leaves', count: 8 },
  },
  shuangjiang: {
    background: '#f1e4dc',
    text: '#43200f',
    muted: '#76503c',
    accent: '#c2401c',
    particles: { kind: 'leaves', count: 16 },
  },
  // 冬
  lidong: {
    background: '#eef1f5',
    text: '#1c2a3a',
    muted: '#546477',
    accent: '#3c5a80',
  },
  xiaoxue: {
    background: '#e5ecf5',
    text: '#1c2b3f',
    muted: '#53647a',
    accent: '#5b7fae',
    particles: { kind: 'snow', count: 20, color: '#9fb5d0' },
  },
  daxue: {
    background: '#2c3e55',
    text: '#f2f5f9',
    muted: '#bccadb',
    accent: '#a9c8ee',
    dark: true,
    particles: { kind: 'snow', count: 70 },
  },
  dongzhi: {
    background: '#2a2238',
    text: '#f6efe6',
    muted: '#c8bccf',
    accent: '#f2b35a',
    dark: true,
    particles: { kind: 'snow', count: 18 },
  },
  xiaohan: {
    background: '#e3eef5',
    text: '#14303f',
    muted: '#4a6676',
    accent: '#3a86b0',
  },
  dahan: {
    background: '#22344b',
    text: '#f2f5f9',
    muted: '#b9c6d6',
    accent: '#f4b6b0',
    dark: true,
    particles: { kind: 'snow', count: 40 },
  },
}
