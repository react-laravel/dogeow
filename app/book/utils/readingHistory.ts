'use client'

import { useSyncExternalStore } from 'react'

/** 书架「继续阅读」用的最近阅读记录，所有书共用一个 key。 */
export const READING_HISTORY_STORAGE_KEY = 'dogeow-book-reader:history'

export interface ReadingHistoryEntry {
  bookId: string
  chapterId: string
  chapterTitle: string
  /** 0-based position of the chapter in the whole book */
  chapterIndex: number
  chapterCount: number
  /** 0–1 scroll progress inside the chapter */
  chapterProgress: number
  readAt: number
}

type ReadingHistory = Record<string, ReadingHistoryEntry>

const EMPTY: ReadingHistory = {}
const listeners = new Set<() => void>()
let cachedRaw: string | null = null
let cachedHistory: ReadingHistory = EMPTY

function isEntry(value: unknown): value is ReadingHistoryEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return (
    typeof entry.bookId === 'string' &&
    typeof entry.chapterId === 'string' &&
    typeof entry.chapterTitle === 'string' &&
    typeof entry.chapterIndex === 'number' &&
    typeof entry.chapterCount === 'number' &&
    typeof entry.readAt === 'number'
  )
}

export function readReadingHistory(): ReadingHistory {
  if (typeof window === 'undefined') return EMPTY
  let raw: string | null = null
  try {
    raw = localStorage.getItem(READING_HISTORY_STORAGE_KEY)
  } catch {
    return EMPTY
  }
  if (raw === cachedRaw) return cachedHistory

  let next: ReadingHistory = EMPTY
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (parsed && typeof parsed === 'object') {
      next = Object.fromEntries(
        Object.entries(parsed as Record<string, unknown>).filter(([, entry]) => isEntry(entry))
      ) as ReadingHistory
    }
  } catch {
    next = EMPTY
  }
  cachedRaw = raw
  cachedHistory = next
  return next
}

export function recordReadingProgress(entry: Omit<ReadingHistoryEntry, 'readAt'>): void {
  if (typeof window === 'undefined') return
  const history = readReadingHistory()
  const next: ReadingHistory = {
    ...history,
    [entry.bookId]: {
      ...entry,
      chapterProgress: Math.min(1, Math.max(0, entry.chapterProgress)),
      readAt: Date.now(),
    },
  }
  try {
    localStorage.setItem(READING_HISTORY_STORAGE_KEY, JSON.stringify(next))
  } catch {
    return
  }
  listeners.forEach(listener => listener())
}

/** Entries most recently read first. */
export function sortByRecent(history: ReadingHistory): ReadingHistoryEntry[] {
  return Object.values(history).sort((a, b) => b.readAt - a.readAt)
}

/** Whole-book progress, counting finished chapters plus the part of the current one. */
export function getBookProgress(entry: ReadingHistoryEntry): number {
  if (entry.chapterCount <= 0) return 0
  const done = entry.chapterIndex + Math.min(1, Math.max(0, entry.chapterProgress))
  return Math.min(1, Math.max(0, done / entry.chapterCount))
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === READING_HISTORY_STORAGE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useReadingHistory(): ReadingHistory {
  return useSyncExternalStore(subscribe, readReadingHistory, () => EMPTY)
}
