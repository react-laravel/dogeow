import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'
import type { TodoPriority } from '../types'

export type DueTone = 'overdue' | 'today' | 'soon' | 'later'

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

export const PRIORITY_OPTIONS: { value: TodoPriority; label: string; className: string }[] = [
  { value: 0, label: '无', className: 'text-muted-foreground' },
  { value: 1, label: '低', className: 'text-sky-500' },
  { value: 2, label: '中', className: 'text-amber-500' },
  { value: 3, label: '高', className: 'text-red-500' },
]

export function getPriorityOption(priority: TodoPriority) {
  return PRIORITY_OPTIONS.find(option => option.value === priority) ?? PRIORITY_OPTIONS[0]
}

/** 本地日期转 YYYY-MM-DD（不走 UTC，避免跨时区差一天） */
export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/** 截止日期的友好文案与语气（逾期 / 今天 / 一周内 / 更晚） */
export function describeDueDate(
  dueDate: string,
  today: Date = new Date()
): {
  label: string
  tone: DueTone
} {
  const due = parseISO(dueDate)
  const diff = differenceInCalendarDays(due, today)

  let label: string
  if (diff === 0) label = '今天'
  else if (diff === 1) label = '明天'
  else if (diff === -1) label = '昨天'
  else if (diff > 1 && diff < 7) label = `周${WEEKDAYS[due.getDay()]}`
  else if (due.getFullYear() === today.getFullYear()) label = format(due, 'M月d日')
  else label = format(due, 'yyyy年M月d日')

  const tone: DueTone = diff < 0 ? 'overdue' : diff === 0 ? 'today' : diff < 7 ? 'soon' : 'later'
  return { label, tone }
}

/** 某个星期几的下一次出现（含今天） */
function nextWeekday(today: Date, weekday: number): Date {
  return addDays(today, (weekday - today.getDay() + 7) % 7)
}

const DATE_TOKENS: Record<string, (today: Date) => Date> = {
  今天: today => today,
  明天: today => addDays(today, 1),
  后天: today => addDays(today, 2),
}

const PRIORITY_TOKENS: Record<string, TodoPriority> = {
  '!1': 1,
  '!2': 2,
  '!3': 3,
  '!低': 1,
  '!中': 2,
  '!高': 3,
}

export interface ParsedQuickAdd {
  title: string
  due_date: string | null
  priority: TodoPriority
}

/**
 * 解析快速添加输入：以空格分隔的「今天 / 明天 / 后天 / 周一…周日」设为截止日期，
 * 「!高 / !中 / !低 / !1-!3」设为优先级；只识别独立的词，避免误伤标题内容。
 */
export function parseQuickAdd(input: string, today: Date = new Date()): ParsedQuickAdd {
  let dueDate: string | null = null
  let priority: TodoPriority = 0
  const words: string[] = []

  for (const word of input.trim().split(/\s+/)) {
    const normalized = word.replace(/^！/, '!')
    const weekdayMatch = /^(?:周|星期)([日天一二三四五六])$/.exec(word)

    if (DATE_TOKENS[word]) {
      dueDate = toDateKey(DATE_TOKENS[word](today))
    } else if (weekdayMatch) {
      const index = weekdayMatch[1] === '天' ? 0 : WEEKDAYS.indexOf(weekdayMatch[1])
      dueDate = toDateKey(nextWeekday(today, index))
    } else if (PRIORITY_TOKENS[normalized] !== undefined) {
      priority = PRIORITY_TOKENS[normalized]
    } else if (word) {
      words.push(word)
    }
  }

  const title = words.join(' ')
  // 只输入了关键词时，按原文作为标题
  if (!title) return { title: input.trim(), due_date: null, priority: 0 }
  return { title, due_date: dueDate, priority }
}
