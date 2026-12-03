'use client'

import { useEffect, useRef, useState } from 'react'

// ─── Types ────────────────────────────────────────────────────────────

export interface ReadingPosition {
  scrollTop: number
}

export interface BookJumpTarget<ChapterId = string | number> {
  chapterId: ChapterId
  scrollTop: number
  pairIndex?: number | null
}

// ─── Scroll container detection ──────────────────────────────────────

function canScrollY(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el)
  const overflowY = style.overflowY
  return (
    (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
    el.scrollHeight > el.clientHeight
  )
}

/** Walk up the DOM to find the element that actually scrolls. */
export function findScrollingAncestor(el: HTMLElement | null): HTMLElement | null {
  if (!el) return null

  let current: HTMLElement | null = el
  while (current) {
    if (canScrollY(current)) return current

    if (current.hasAttribute('data-scroll-container')) {
      return current
    }

    current = current.parentElement
  }

  const knownContainer =
    document.getElementById('main-scroll') ?? document.getElementById('main-container')
  if (knownContainer instanceof HTMLElement) return knownContainer

  return null
}

// ─── Reading position ────────────────────────────────────────────────

const READING_ANCHOR_RATIO = 0.28

/** Return the current scroll position. For pair-based books, pass `findPairIndex` to also capture the nearest pair. */
export function getReadingPosition(
  container: HTMLElement | null,
  findPairIndex?: (container: HTMLElement) => number | null
): ReadingPosition & { pairIndex: number | null } {
  if (!container) return { scrollTop: 0, pairIndex: null }

  const scrollContainer = findScrollingAncestor(container) ?? container
  const result: ReadingPosition & { pairIndex: number | null } = {
    scrollTop: scrollContainer.scrollTop,
    pairIndex: null,
  }

  if (findPairIndex) {
    result.pairIndex = findPairIndex(container)
  }

  return result
}

// ─── Pair index detection (bilingual books) ──────────────────────────

export function findNearestPairIndex(container: HTMLElement): number | null {
  const scrollContainer = findScrollingAncestor(container) ?? container
  const viewportRect = scrollContainer.getBoundingClientRect()
  const viewportHeight = scrollContainer.clientHeight || viewportRect.height
  const anchorY = viewportRect.top + viewportHeight * READING_ANCHOR_RATIO
  const pairs = container.querySelectorAll('[data-pair-index]')

  let pairIndex: number | null = null
  let bestDistance = Infinity

  pairs.forEach(node => {
    if (!(node instanceof HTMLElement)) return

    const rect = node.getBoundingClientRect()
    if (rect.bottom < viewportRect.top || rect.top > viewportRect.bottom) return

    const centerY = rect.top + rect.height / 2
    const distance = Math.abs(centerY - anchorY)
    if (distance >= bestDistance) return

    const parsed = Number(node.getAttribute('data-pair-index'))
    if (!Number.isFinite(parsed)) return

    bestDistance = distance
    pairIndex = parsed
  })

  return pairIndex
}

// ─── Element scrolling ───────────────────────────────────────────────

export function scrollElementIntoContainer(
  container: HTMLElement,
  element: HTMLElement,
  block: 'center' | 'start' | 'anchor' = 'center'
): void {
  const elementTop = element.getBoundingClientRect().top
  const containerTop = container.getBoundingClientRect().top
  const delta = elementTop - containerTop

  if (block === 'center') {
    container.scrollTop += delta - (container.clientHeight - element.clientHeight) / 2
    return
  }

  if (block === 'anchor') {
    container.scrollTop += delta - container.clientHeight * READING_ANCHOR_RATIO
    return
  }

  container.scrollTop += delta
}

/**
 * Keep the narrated pair's start in the reading zone.
 * Avoids centering tall paragraphs (which would push the highlight above the viewport).
 */
function getVisibleReadingBottom(container: HTMLElement, bounds: DOMRect): number {
  const toolbar = container.closest('[data-reader-theme]')?.querySelector('[data-reader-toolbar]')
  if (!(toolbar instanceof HTMLElement)) return bounds.bottom
  const rect = toolbar.getBoundingClientRect()
  if (rect.width <= 0 || rect.right <= bounds.left || rect.left >= bounds.right)
    return bounds.bottom
  return Math.max(bounds.top, Math.min(bounds.bottom, rect.top))
}

export function scrollNarrationPairIntoView(
  container: HTMLElement | null,
  pairIndex: number
): void {
  if (!container) return

  const target = container.querySelector(`[data-pair-index="${pairIndex}"]`)
  if (!(target instanceof HTMLElement)) return

  const scrollContainer = findScrollingAncestor(container) ?? container
  const containerRect = scrollContainer.getBoundingClientRect()
  const targetRect = target.getBoundingClientRect()
  const visibleBottom = getVisibleReadingBottom(container, containerRect)
  const topPadding = 12
  const anchorY = containerRect.top + scrollContainer.clientHeight * READING_ANCHOR_RATIO

  const startVisible =
    targetRect.top >= containerRect.top + topPadding &&
    targetRect.top <= Math.min(anchorY + 48, visibleBottom - 20)

  if (startVisible) return

  scrollElementIntoContainer(scrollContainer, target, 'anchor')
}

/**
 * Turn the reading viewport when the spoken word reaches its last visible line.
 * A small overlap keeps the previous line visible so the page change is easy to follow.
 */
export function scrollNarrationHighlightIntoView(
  container: HTMLElement | null,
  pairIndex: number
): void {
  if (!container) return

  const pair = container.querySelector(`[data-pair-index="${pairIndex}"]`)
  const highlight = pair?.querySelector('[data-narration-highlight]')
  if (!(highlight instanceof HTMLElement)) return

  const scrollContainer = findScrollingAncestor(container) ?? container
  const containerRect = scrollContainer.getBoundingClientRect()
  const highlightRect = highlight.getBoundingClientRect()
  const topPadding = 12
  const bottomPadding = 20
  const pageOverlap = 48

  if (highlightRect.top < containerRect.top + topPadding) {
    scrollElementIntoContainer(scrollContainer, highlight, 'anchor')
    return
  }

  const visibleBottom = getVisibleReadingBottom(container, containerRect)
  if (highlightRect.bottom <= visibleBottom - bottomPadding) return

  const pageHeight = Math.max(visibleBottom - containerRect.top - pageOverlap, 1)
  const maxScrollTop = Math.max(scrollContainer.scrollHeight - scrollContainer.clientHeight, 0)
  scrollContainer.scrollTop = Math.min(scrollContainer.scrollTop + pageHeight, maxScrollTop)
}

// ─── Jump scheduling ────────────────────────────────────────────────

const MAX_JUMP_ATTEMPTS = 20
const JUMP_RETRY_INTERVAL = 80

function findPairElement(container: HTMLElement, pairIndex: number): HTMLElement | null {
  for (let index = pairIndex; index >= 0; index--) {
    const node = container.querySelector<HTMLElement>(`[data-pair-index="${index}"]`)
    if (node) return node
  }
  return null
}

export function applyBookJump(container: HTMLElement, target: BookJumpTarget): void {
  const scrollContainer = findScrollingAncestor(container) ?? container

  if (target.pairIndex != null) {
    const pair = findPairElement(container, target.pairIndex)
    if (pair) {
      scrollElementIntoContainer(scrollContainer, pair, 'start')
      return
    }
  }

  scrollContainer.scrollTop = target.scrollTop
}

export function scheduleBookJump<ChapterId>(
  container: HTMLElement,
  target: BookJumpTarget<ChapterId>,
  onComplete?: () => void
): () => void {
  let attempts = 0
  let timer: ReturnType<typeof setTimeout> | null = null
  let cancelled = false

  const tryJump = () => {
    if (cancelled) return
    attempts++

    const scrollContainer = findScrollingAncestor(container)
    if (!scrollContainer) {
      onComplete?.()
      return
    }

    const viewportRect = scrollContainer.getBoundingClientRect()
    const viewportHeight = scrollContainer.clientHeight || viewportRect.height

    if (viewportHeight <= 0) {
      if (attempts < MAX_JUMP_ATTEMPTS) {
        timer = setTimeout(tryJump, JUMP_RETRY_INTERVAL)
        return
      }
    }

    if (target.pairIndex != null) {
      const pair = findPairElement(container, target.pairIndex)
      if (pair) {
        const elementRect = pair.getBoundingClientRect()

        if (elementRect.height > 0) {
          const elementOffset = elementRect.top - viewportRect.top
          const anchorOffset = viewportHeight * READING_ANCHOR_RATIO
          const targetScroll = scrollContainer.scrollTop + elementOffset - anchorOffset
          scrollContainer.scrollTop = Math.max(0, Math.round(targetScroll))

          onComplete?.()
          return
        }
      } else if (attempts < MAX_JUMP_ATTEMPTS) {
        timer = setTimeout(tryJump, JUMP_RETRY_INTERVAL)
        return
      }
    }

    if (target.scrollTop > 0) {
      scrollContainer.scrollTop = target.scrollTop
    }

    onComplete?.()
  }

  timer = setTimeout(() => {
    requestAnimationFrame(() => {
      if (!cancelled) tryJump()
    })
  }, 350)

  return () => {
    cancelled = true
    if (timer) clearTimeout(timer)
  }
}

// ─── Persistent reading positions ───────────────────────────────────

const SCROLL_STORAGE_PREFIX = 'dogeow-book-scroll'
/** Keep only the most recently read chapters per book so storage stays small. */
const MAX_SAVED_CHAPTERS = 50

export interface SavedReadingPosition {
  scrollTop: number
  /** Paragraph near the reading anchor; survives font-size / line-height changes. */
  pairIndex: number | null
}

type SavedPositionMap = Record<string, SavedReadingPosition & { savedAt: number }>

function positionsKey(storageKey: string): string {
  return `${SCROLL_STORAGE_PREFIX}:${storageKey}`
}

function readPositions(storageKey: string): SavedPositionMap {
  try {
    const raw = localStorage.getItem(positionsKey(storageKey))
    const parsed: unknown = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? (parsed as SavedPositionMap) : {}
  } catch {
    return {}
  }
}

export function saveScrollPosition(
  storageKey: string,
  chapterId: string | number,
  scrollTop: number,
  pairIndex: number | null = null
): void {
  if (typeof window === 'undefined') return
  try {
    const positions = readPositions(storageKey)
    positions[String(chapterId)] = { scrollTop, pairIndex, savedAt: Date.now() }
    const entries = Object.entries(positions)
      .sort(([, a], [, b]) => (b.savedAt ?? 0) - (a.savedAt ?? 0))
      .slice(0, MAX_SAVED_CHAPTERS)
    localStorage.setItem(positionsKey(storageKey), JSON.stringify(Object.fromEntries(entries)))
  } catch {
    // ignore
  }
}

export function getSavedReadingPosition(
  storageKey: string,
  chapterId: string | number
): SavedReadingPosition | null {
  if (typeof window === 'undefined') return null
  const saved = readPositions(storageKey)[String(chapterId)]
  if (saved && typeof saved.scrollTop === 'number') {
    return {
      scrollTop: Math.max(0, saved.scrollTop),
      pairIndex: typeof saved.pairIndex === 'number' ? saved.pairIndex : null,
    }
  }

  // Older builds kept positions in sessionStorage, one key per chapter.
  try {
    const legacy = sessionStorage.getItem(`${SCROLL_STORAGE_PREFIX}:${storageKey}:${chapterId}`)
    const scrollTop = legacy ? Number(legacy) : NaN
    return Number.isFinite(scrollTop) && scrollTop > 0 ? { scrollTop, pairIndex: null } : null
  } catch {
    return null
  }
}

export function getSavedScrollPosition(storageKey: string, chapterId: string | number): number {
  return getSavedReadingPosition(storageKey, chapterId)?.scrollTop ?? 0
}

const MAX_RESTORE_ATTEMPTS = 30
/** Timers (not rAF) so restoring also works when the page loads in a background tab. */
const RESTORE_RETRY_MS = 32

/**
 * Restore a saved position once the chapter has rendered.
 * Uses the exact scrollTop when the layout is unchanged; if the reader changed font size
 * or line height meanwhile, falls back to putting the saved paragraph at the reading anchor.
 */
export function restoreReadingPosition(
  container: HTMLElement,
  saved: SavedReadingPosition,
  onComplete?: () => void
): () => void {
  let attempts = 0
  let handle: ReturnType<typeof setTimeout> | null = null

  const attempt = () => {
    handle = null
    attempts++
    const scrollContainer = findScrollingAncestor(container) ?? container
    const maxScroll = scrollContainer.scrollHeight - scrollContainer.clientHeight
    const pair =
      saved.pairIndex != null
        ? container.querySelector<HTMLElement>(`[data-pair-index="${saved.pairIndex}"]`)
        : null
    const ready = saved.pairIndex != null ? pair !== null : maxScroll >= saved.scrollTop

    if (!ready && attempts < MAX_RESTORE_ATTEMPTS) {
      handle = setTimeout(attempt, RESTORE_RETRY_MS)
      return
    }

    scrollContainer.scrollTop = saved.scrollTop
    if (pair && findNearestPairIndex(container) !== saved.pairIndex) {
      const viewportRect = scrollContainer.getBoundingClientRect()
      const rect = pair.getBoundingClientRect()
      const anchorY = viewportRect.top + scrollContainer.clientHeight * READING_ANCHOR_RATIO
      scrollContainer.scrollTop = Math.max(
        0,
        Math.round(scrollContainer.scrollTop + rect.top + rect.height / 2 - anchorY)
      )
    }
    onComplete?.()
  }

  handle = setTimeout(attempt, 0)
  return () => {
    if (handle !== null) clearTimeout(handle)
  }
}

// ─── Auto-save scroll on scroll events ───────────────────────────────

/**
 * Persist the reading position while the reader scrolls.
 * `enabled` should be false while a chapter is loading, otherwise the scroll reset caused by
 * clearing the old chapter would overwrite the new chapter's saved position.
 */
export function useScrollSaver(
  contentRef: React.RefObject<HTMLDivElement | null>,
  storageKey: string,
  chapterId: string | number,
  enabled = true,
  debounceMs = 200
): void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const enabledRef = useRef(enabled)

  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  useEffect(() => {
    const onScroll = () => {
      if (!contentRef.current) return
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        const content = contentRef.current
        if (!content || !enabledRef.current) return
        const scrollEl = findScrollingAncestor(content)
        saveScrollPosition(
          storageKey,
          chapterId,
          scrollEl?.scrollTop ?? content.scrollTop,
          findNearestPairIndex(content)
        )
      }, debounceMs)
    }

    const scrollEl = contentRef.current ? findScrollingAncestor(contentRef.current) : null
    const node = scrollEl || contentRef.current
    node?.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      node?.removeEventListener('scroll', onScroll)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [contentRef, storageKey, chapterId, debounceMs])
}

// ─── Chapter progress ────────────────────────────────────────────────

/** 0–1 scroll progress of the reading container. */
export function getScrollProgress(el: HTMLElement): number {
  const max = el.scrollHeight - el.clientHeight
  if (max <= 0) return 1
  return Math.min(1, Math.max(0, el.scrollTop / max))
}

/** Tracks chapter scroll progress, throttled to one update per frame. */
export function useScrollProgress(
  contentRef: React.RefObject<HTMLDivElement | null>,
  resetKey: unknown
): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const node = contentRef.current
    if (!node) return
    let frame: number | null = null
    const update = () => {
      frame = null
      setProgress(getScrollProgress(node))
    }
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update)
    }
    node.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      node.removeEventListener('scroll', onScroll)
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [contentRef, resetKey])

  return progress
}
