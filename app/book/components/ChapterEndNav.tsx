'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

interface ChapterEndNavProps {
  prevTitle?: string
  nextTitle?: string
  onPrev?: () => void
  onNext?: () => void
}

/** 章末导航：读完一章后不必再找底部工具栏就能继续下一章。 */
export function ChapterEndNav({ prevTitle, nextTitle, onPrev, onNext }: ChapterEndNavProps) {
  return (
    <nav
      aria-label="章节导航"
      data-reader-ignore-tap
      className="mx-auto mt-12 max-w-3xl px-5 sm:px-8"
    >
      <div className="mb-6 flex items-center gap-3 text-xs opacity-50" aria-hidden>
        <span className="h-px flex-1 bg-current opacity-30" />
        本章完
        <span className="h-px flex-1 bg-current opacity-30" />
      </div>
      {onNext && nextTitle ? (
        <button
          type="button"
          onClick={onNext}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-current/15 px-5 py-4 text-left transition-colors hover:bg-current/5 focus-visible:ring-2 focus-visible:ring-current/40 focus-visible:outline-none"
        >
          <span className="min-w-0">
            <span className="block text-xs opacity-60">下一章</span>
            <span className="mt-0.5 block truncate text-base font-medium">{nextTitle}</span>
          </span>
          <ChevronRight className="size-5 shrink-0 opacity-60" />
        </button>
      ) : (
        <p className="py-4 text-center text-sm opacity-60">已经是最后一章</p>
      )}
      {onPrev && prevTitle ? (
        <button
          type="button"
          onClick={onPrev}
          className="mx-auto mt-3 flex max-w-full items-center gap-1 rounded-lg px-3 py-2 text-xs opacity-60 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-current/40 focus-visible:outline-none"
        >
          <ChevronLeft className="size-3.5 shrink-0" />
          <span className="truncate">上一章：{prevTitle}</span>
        </button>
      ) : null}
    </nav>
  )
}
