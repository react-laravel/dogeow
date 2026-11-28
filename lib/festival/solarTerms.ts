/**
 * 二十四节气：按太阳视黄经计算交节时刻（Meeus 低精度太阳位置公式，误差约 0.01°，
 * 即十几分钟），以北京时间判断落在哪一天，无需维护年份日期表。
 */

export type SolarTermSeason = 'spring' | 'summer' | 'autumn' | 'winter'

export type SolarTermKey =
  | 'xiaohan'
  | 'dahan'
  | 'lichun'
  | 'yushui'
  | 'jingzhe'
  | 'chunfen'
  | 'qingming'
  | 'guyu'
  | 'lixia'
  | 'xiaoman'
  | 'mangzhong'
  | 'xiazhi'
  | 'xiaoshu'
  | 'dashu'
  | 'liqiu'
  | 'chushu'
  | 'bailu'
  | 'qiufen'
  | 'hanlu'
  | 'shuangjiang'
  | 'lidong'
  | 'xiaoxue'
  | 'daxue'
  | 'dongzhi'

export interface SolarTerm {
  key: SolarTermKey
  name: string
  /** 太阳视黄经（度） */
  longitude: number
  season: SolarTermSeason
  /** 常见的公历日期 [月, 日]，仅用于展示 */
  usual: [number, number]
  /** 三候 */
  hou: [string, string, string]
  line: string
}

type TermSeed = [SolarTermKey, string, [number, number], [string, string, string], string]

/** 按公历顺序，从小寒（黄经 285°）开始，每个节气相差 15° */
const TERM_SEEDS: TermSeed[] = [
  [
    'xiaohan',
    '小寒',
    [1, 5],
    ['雁北乡', '鹊始巢', '雉始雊'],
    '一年里最冷的日子开始了，出门记得把围巾系好。',
  ],
  [
    'dahan',
    '大寒',
    [1, 20],
    ['鸡始乳', '征鸟厉疾', '水泽腹坚'],
    '寒气到了顶点，再熬一熬，春天就在路上。',
  ],
  [
    'lichun',
    '立春',
    [2, 4],
    ['东风解冻', '蛰虫始振', '鱼陟负冰'],
    '东风吹来，后花园的泥土开始松动。',
  ],
  [
    'yushui',
    '雨水',
    [2, 19],
    ['獭祭鱼', '鸿雁来', '草木萌动'],
    '天气回暖，雨水多了起来，草木悄悄冒芽。',
  ],
  ['jingzhe', '惊蛰', [3, 5], ['桃始华', '仓庚鸣', '鹰化为鸠'], '春雷一响，冬眠的小虫都醒了。'],
  ['chunfen', '春分', [3, 20], ['玄鸟至', '雷乃发声', '始电'], '昼夜平分，正是放风筝的好时候。'],
  [
    'qingming',
    '清明',
    [4, 5],
    ['桐始华', '田鼠化为鴽', '虹始见'],
    '气清景明，适合踏青，也适合想念。',
  ],
  ['guyu', '谷雨', [4, 20], ['萍始生', '鸣鸠拂其羽', '戴胜降于桑'], '雨生百谷，春天的最后一程。'],
  ['lixia', '立夏', [5, 5], ['蝼蝈鸣', '蚯蚓出', '王瓜生'], '春去夏来，绿荫一天比一天浓。'],
  [
    'xiaoman',
    '小满',
    [5, 21],
    ['苦菜秀', '靡草死', '麦秋至'],
    '麦粒渐渐饱满，小满就好，不必大满。',
  ],
  [
    'mangzhong',
    '芒种',
    [6, 5],
    ['螳螂生', '鵙始鸣', '反舌无声'],
    '有芒的麦子收，有芒的稻子种，忙起来了。',
  ],
  ['xiazhi', '夏至', [6, 21], ['鹿角解', '蜩始鸣', '半夏生'], '一年中白昼最长的一天，多晒晒太阳。'],
  ['xiaoshu', '小暑', [7, 7], ['温风至', '蟋蟀居壁', '鹰始挚'], '热浪初起，记得多喝水。'],
  [
    'dashu',
    '大暑',
    [7, 22],
    ['腐草为萤', '土润溽暑', '大雨时行'],
    '最热的时节，一碗绿豆汤刚刚好。',
  ],
  ['liqiu', '立秋', [8, 7], ['凉风至', '白露降', '寒蝉鸣'], '暑气未消，但风里已经有了凉意。'],
  ['chushu', '处暑', [8, 23], ['鹰乃祭鸟', '天地始肃', '禾乃登'], '处是止的意思，炎热就要结束了。'],
  ['bailu', '白露', [9, 7], ['鸿雁来', '玄鸟归', '群鸟养羞'], '早晚露水凝白，添件薄衫吧。'],
  ['qiufen', '秋分', [9, 23], ['雷始收声', '蛰虫坯户', '水始涸'], '昼夜又一次平分，秋色正好。'],
  ['hanlu', '寒露', [10, 8], ['鸿雁来宾', '雀入大水为蛤', '菊有黄华'], '露水更凉了，菊花正开。'],
  [
    'shuangjiang',
    '霜降',
    [10, 23],
    ['豺乃祭兽', '草木黄落', '蛰虫咸俯'],
    '清晨开始见霜，秋天的最后一个节气。',
  ],
  [
    'lidong',
    '立冬',
    [11, 7],
    ['水始冰', '地始冻', '雉入大水为蜃'],
    '冬天从今天开始，适合一顿热饺子。',
  ],
  [
    'xiaoxue',
    '小雪',
    [11, 22],
    ['虹藏不见', '天气上升地气下降', '闭塞而成冬'],
    '天气渐冷，北方或许已经飘起小雪。',
  ],
  ['daxue', '大雪', [12, 7], ['鹖鴠不鸣', '虎始交', '荔挺出'], '雪下得更大了，围炉煮茶正当时。'],
  [
    'dongzhi',
    '冬至',
    [12, 21],
    ['蚯蚓结', '麋角解', '水泉动'],
    '白昼最短的一天，过了今天，日子一天天变长。',
  ],
]

function seasonOf(index: number): SolarTermSeason {
  // 立春（索引 2）起每 6 个节气一季，小寒、大寒归冬季
  const fromLichun = (index + 22) % 24
  return (['spring', 'summer', 'autumn', 'winter'] as const)[Math.floor(fromLichun / 6)]
}

export const SOLAR_TERMS: SolarTerm[] = TERM_SEEDS.map(([key, name, usual, hou, line], index) => ({
  key,
  name,
  longitude: (285 + index * 15) % 360,
  season: seasonOf(index),
  usual,
  hou,
  line,
}))

const DEG = Math.PI / 180
const DAY_MS = 86_400_000
/** 节气以北京时间（UTC+8）定日 */
const CHINA_OFFSET_MS = 8 * 3_600_000

/** 某一时刻的太阳视黄经（度，0–360） */
export function sunLongitude(timeMs: number): number {
  const t = (timeMs / DAY_MS + 2440587.5 - 2451545) / 36525
  const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t
  const m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * DEG
  const c =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * m) +
    0.000289 * Math.sin(3 * m)
  const omega = (125.04 - 1934.136 * t) * DEG
  const apparent = l0 + c - 0.00569 - 0.00478 * Math.sin(omega)
  return ((apparent % 360) + 360) % 360
}

/** 某个公历日（取其年月日，按北京时间的 0–24 点）交节的节气，没有则返回 null */
export function getSolarTerm(date: Date): SolarTerm | null {
  const start = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - CHINA_OFFSET_MS
  const from = sunLongitude(start)
  let to = sunLongitude(start + DAY_MS)
  if (to < from) to += 360

  const crossing = Math.ceil(from / 15) * 15
  if (crossing >= to) return null
  const longitude = crossing % 360
  return SOLAR_TERMS.find(term => term.longitude === longitude) ?? null
}

/** 某一年 24 个节气各自的日期，按公历顺序 */
export function getSolarTermDates(year: number): Array<{ term: SolarTerm; date: Date }> {
  const result: Array<{ term: SolarTerm; date: Date }> = []
  for (let day = new Date(year, 0, 1); day.getFullYear() === year; ) {
    const term = getSolarTerm(day)
    if (term) result.push({ term, date: day })
    day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)
  }
  return result
}
