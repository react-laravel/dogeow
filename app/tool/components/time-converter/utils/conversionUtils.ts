import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import {
  ERROR_MESSAGES,
  ERROR_MESSAGE_LIST,
  OUT_OF_RANGE_PREFIX,
  MIN_YEAR,
  MAX_YEAR,
  MILLISECOND_THRESHOLD,
} from '../constants'

/**
 * 验证年份是否在有效范围内
 */
export const validateYear = (year: number): boolean => year >= MIN_YEAR && year <= MAX_YEAR

/**
 * 清理时间戳输入（只保留数字）
 */
export const cleanTimestamp = (input: string): string => input.replace(/\D/g, '')

/**
 * 标准化日期时间格式
 */
export const standardizeDateTime = (input: string): string => {
  const [date, time] = input.split(' ')
  const dateParts = date?.split('-') ?? []
  if (dateParts.length !== 3) return input
  const [year, month, day] = dateParts
  const standardDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  return time ? `${standardDate} ${time}` : standardDate
}

/**
 * 验证输出是否有效（不是错误消息）
 */
export const isValidOutput = (output: string, errorMessageList: readonly string[]): boolean =>
  Boolean(output && !errorMessageList.includes(output as (typeof errorMessageList)[number]))

/**
 * 判断输出是否为错误/警告提示（含年份越界提示），用于以错误样式展示而非当作结果
 */
export const isErrorOutput = (output: string): boolean =>
  Boolean(
    output &&
    ((ERROR_MESSAGE_LIST as readonly string[]).includes(output) ||
      output.startsWith(OUT_OF_RANGE_PREFIX))
  )

/**
 * 描述时间戳：识别秒 / 毫秒，并给出相对现在的时间（如「3 天前」）。
 * 无法识别时返回 null。
 */
export const describeTimestamp = (
  raw: string,
  now: Date = new Date()
): { unit: '秒' | '毫秒'; relative: string } | null => {
  const clean = cleanTimestamp(raw)
  if (!clean) return null
  const isMs = clean.length >= MILLISECOND_THRESHOLD
  const date = new Date(isMs ? Number(clean) : Number(clean) * 1000)
  if (isNaN(date.getTime()) || !validateYear(date.getFullYear())) return null
  const relative =
    Math.abs(date.getTime() - now.getTime()) < 1000
      ? '刚刚'
      : formatDistanceToNow(date, { addSuffix: true, locale: zhCN })
  return { unit: isMs ? '毫秒' : '秒', relative }
}
