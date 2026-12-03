'use client'

import { useEffect, useRef } from 'react'

const INTERACTIVE_SELECTOR =
  'a,button,input,textarea,select,label,[role="button"],[role="dialog"],[contenteditable="true"],[data-reader-ignore-tap]'

export function hasActiveTextSelection(): boolean {
  if (typeof window === 'undefined') return false
  const selection = window.getSelection()
  return Boolean(selection && !selection.isCollapsed && selection.toString().trim())
}

/**
 * A plain tap on the page text toggles the reader chrome (immersive mode).
 * Taps on controls, or taps that finish/dismiss a text selection, are ignored.
 */
export function shouldToggleReaderChrome(
  target: EventTarget | null,
  hadSelectionOnPointerDown: boolean
): boolean {
  if (!(target instanceof Element)) return false
  if (target.closest(INTERACTIVE_SELECTOR)) return false
  if (hadSelectionOnPointerDown || hasActiveTextSelection()) return false
  return true
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  return Boolean(target.closest('input,textarea,select,[role="dialog"]'))
}

/** ← / → switch chapters on desktop; vertical keys keep their native scrolling. */
export function useChapterKeyboardNav(onPrev?: () => void, onNext?: () => void): void {
  const handlersRef = useRef({ onPrev, onNext })

  useEffect(() => {
    handlersRef.current = { onPrev, onNext }
  }, [onPrev, onNext])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.shiftKey || isTypingTarget(event.target)) return
      const handler =
        event.key === 'ArrowLeft'
          ? handlersRef.current.onPrev
          : event.key === 'ArrowRight'
            ? handlersRef.current.onNext
            : undefined
      if (!handler) return
      event.preventDefault()
      handler()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
