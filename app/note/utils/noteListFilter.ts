import type { Note, NoteCategorySummary, NoteTagSummary } from '../types/note'
import { getNotePreviewText } from './noteUtils'

export type NoteSortKey = 'updated' | 'created' | 'title'

export const NOTE_SORT_OPTIONS: { value: NoteSortKey; label: string }[] = [
  { value: 'updated', label: '最近更新' },
  { value: 'created', label: '最近创建' },
  { value: 'title', label: '标题 A-Z' },
]

function toTime(value: string | undefined): number {
  const time = value ? new Date(value).getTime() : 0
  return Number.isNaN(time) ? 0 : time
}

export function sortNotes(notes: Note[], sortKey: NoteSortKey): Note[] {
  return [...notes].sort((a, b) => {
    if (sortKey === 'title') {
      return (a.title || '').localeCompare(b.title || '', 'zh-Hans-CN')
    }
    const field = sortKey === 'created' ? 'created_at' : 'updated_at'
    return toTime(b[field]) - toTime(a[field])
  })
}

/** 汇总列表中出现过的标签，按使用次数降序 */
export function collectNoteTags(notes: Note[]): (NoteTagSummary & { count: number })[] {
  const map = new Map<number, NoteTagSummary & { count: number }>()
  for (const note of notes) {
    for (const tag of note.tags ?? []) {
      const existing = map.get(tag.id)
      if (existing) existing.count += 1
      else map.set(tag.id, { ...tag, count: 1 })
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** 汇总列表中出现过的分类，按名称排序 */
export function collectNoteCategories(notes: Note[]): NoteCategorySummary[] {
  const map = new Map<number, NoteCategorySummary>()
  for (const note of notes) {
    if (note.category) map.set(note.category.id, note.category)
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'))
}

/** 分类筛选值：null 为全部，'none' 为未分类 */
export type NoteCategoryFilter = number | 'none' | null

/** 按关键词（标题、摘要、分类、标签）、标签和分类筛选 */
export function filterNotes(
  notes: Note[],
  query: string,
  tagId: number | null,
  categoryFilter: NoteCategoryFilter = null
): Note[] {
  const keyword = query.trim().toLocaleLowerCase()
  return notes.filter(note => {
    if (tagId !== null && !note.tags?.some(tag => tag.id === tagId)) return false
    if (categoryFilter === 'none' && note.category) return false
    if (typeof categoryFilter === 'number' && note.category?.id !== categoryFilter) return false
    if (!keyword) return true
    const haystack = [
      note.title,
      getNotePreviewText(note),
      note.category?.name ?? '',
      ...(note.tags ?? []).map(tag => tag.name),
    ]
      .join(' ')
      .toLocaleLowerCase()
    return haystack.includes(keyword)
  })
}

/** 解析列表页 URL 中的 ?tag= 与 ?category= 筛选参数 */
export function parseNoteListFilters(search: string): {
  tagId: number | null
  categoryFilter: NoteCategoryFilter
} {
  const params = new URLSearchParams(search)
  const toId = (value: string | null) => {
    const id = Number(value)
    return value && Number.isInteger(id) && id > 0 ? id : null
  }
  const category = params.get('category')
  return {
    tagId: toId(params.get('tag')),
    categoryFilter: category === 'none' ? 'none' : toId(category),
  }
}
