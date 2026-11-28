/** 农历换算：用浏览器内置的 Intl 中国农历，无需维护年份日期表 */

export interface LunarDate {
  month: number
  day: number
  leap: boolean
}

let numericFormatter: Intl.DateTimeFormat | null | undefined
let monthNameFormatter: Intl.DateTimeFormat | null | undefined

function createFormatter(locale: string, month: 'numeric' | 'long'): Intl.DateTimeFormat | null {
  try {
    return new Intl.DateTimeFormat(locale, { month, day: 'numeric' })
  } catch {
    return null
  }
}

/** 本地日期对应的农历月日；环境不支持农历时返回 null */
export function getLunarDate(date: Date): LunarDate | null {
  if (numericFormatter === undefined)
    numericFormatter = createFormatter('en-u-ca-chinese', 'numeric')
  if (!numericFormatter) return null

  const parts = numericFormatter.formatToParts(date)
  const monthPart = parts.find(part => part.type === 'month')?.value ?? ''
  const dayPart = parts.find(part => part.type === 'day')?.value ?? ''
  const month = Number.parseInt(monthPart, 10)
  const day = Number.parseInt(dayPart, 10)
  if (Number.isNaN(month) || Number.isNaN(day)) return null

  return { month, day, leap: /bis|闰/.test(monthPart) }
}

/** 闰月不算节日 */
export function isLunar(date: Date, month: number, days: number[]): boolean {
  const lunar = getLunarDate(date)
  return !!lunar && !lunar.leap && lunar.month === month && days.includes(lunar.day)
}

const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

/** 农历日的中文写法：初一…初十、十一…二十、廿一…廿九、三十 */
export function lunarDayName(day: number): string {
  if (day <= 10) return `初${DIGITS[day]}`
  if (day < 20) return `十${DIGITS[day - 10]}`
  if (day === 20) return '二十'
  if (day < 30) return `廿${DIGITS[day - 20]}`
  return '三十'
}

/** 例如「农历十月二十」「农历闰六月初一」；环境不支持时返回 null */
export function formatLunarDate(date: Date): string | null {
  if (monthNameFormatter === undefined)
    monthNameFormatter = createFormatter('zh-CN-u-ca-chinese', 'long')
  const lunar = getLunarDate(date)
  if (!monthNameFormatter || !lunar) return null

  const monthName = monthNameFormatter
    .formatToParts(date)
    .find(part => part.type === 'month')?.value
  return monthName ? `农历${monthName}${lunarDayName(lunar.day)}` : null
}
