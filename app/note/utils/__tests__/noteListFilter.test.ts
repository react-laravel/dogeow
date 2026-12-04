import { describe, expect, it } from 'vitest'
import type { Note } from '../../types/note'
import {
  collectNoteCategories,
  collectNoteTags,
  filterNotes,
  parseNoteListFilters,
  sortNotes,
} from '../noteListFilter'

const makeNote = (overrides: Partial<Note>): Note => ({
  id: 1,
  title: '',
  content: '',
  content_markdown: '',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  is_draft: false,
  ...overrides,
})

const react = { id: 10, name: 'React', color: '#61dafb' }
const life = { id: 11, name: '生活' }

const notes = [
  makeNote({
    id: 1,
    title: 'B 笔记',
    created_at: '2026-01-03T00:00:00Z',
    updated_at: '2026-01-04T00:00:00Z',
    tags: [react],
  }),
  makeNote({
    id: 2,
    title: 'A 笔记',
    created_at: '2026-01-05T00:00:00Z',
    updated_at: '2026-01-02T00:00:00Z',
    content_markdown: '周末去爬山',
    tags: [react, life],
    category: { id: 3, name: '日记' },
  }),
  makeNote({ id: 3, title: 'C 笔记', updated_at: 'invalid' }),
]

describe('sortNotes', () => {
  it('sorts by updated time, created time or title without mutating input', () => {
    expect(sortNotes(notes, 'updated').map(n => n.id)).toEqual([1, 2, 3])
    expect(sortNotes(notes, 'created').map(n => n.id)).toEqual([2, 1, 3])
    expect(sortNotes(notes, 'title').map(n => n.id)).toEqual([2, 1, 3])
    expect(notes.map(n => n.id)).toEqual([1, 2, 3])
  })
})

describe('collectNoteTags', () => {
  it('collects unique tags ordered by usage', () => {
    expect(collectNoteTags(notes)).toEqual([
      { ...react, count: 2 },
      { ...life, count: 1 },
    ])
  })
})

describe('filterNotes', () => {
  it('matches title, preview, category and tag names case-insensitively', () => {
    expect(filterNotes(notes, 'react', null).map(n => n.id)).toEqual([1, 2])
    expect(filterNotes(notes, '爬山', null).map(n => n.id)).toEqual([2])
    expect(filterNotes(notes, '日记', null).map(n => n.id)).toEqual([2])
    expect(filterNotes(notes, '  ', null)).toHaveLength(3)
  })

  it('narrows by tag and combines with keyword', () => {
    expect(filterNotes(notes, '', life.id).map(n => n.id)).toEqual([2])
    expect(filterNotes(notes, 'B', react.id).map(n => n.id)).toEqual([1])
    expect(filterNotes(notes, '不存在', react.id)).toEqual([])
  })
})

describe('category filtering', () => {
  it('collects categories and filters by category or uncategorized', () => {
    expect(collectNoteCategories(notes)).toEqual([{ id: 3, name: '日记' }])
    expect(filterNotes(notes, '', null, 3).map(n => n.id)).toEqual([2])
    expect(filterNotes(notes, '', null, 'none').map(n => n.id)).toEqual([1, 3])
    expect(filterNotes(notes, '', react.id, 'none').map(n => n.id)).toEqual([1])
  })
})

describe('parseNoteListFilters', () => {
  it('reads positive integer ids and the uncategorized marker', () => {
    expect(parseNoteListFilters('?tag=7&category=3')).toEqual({ tagId: 7, categoryFilter: 3 })
    expect(parseNoteListFilters('?category=none')).toEqual({ tagId: null, categoryFilter: 'none' })
    expect(parseNoteListFilters('?tag=abc&category=-1')).toEqual({
      tagId: null,
      categoryFilter: null,
    })
    expect(parseNoteListFilters('')).toEqual({ tagId: null, categoryFilter: null })
  })
})
