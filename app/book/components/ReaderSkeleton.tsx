'use client'

import type { BookTheme } from '@/app/book/types/reader'
import { getBookThemeStyle, useSystemColorScheme } from '@/app/book/utils/theme'

const LINE_WIDTHS = ['92%', '100%', '96%', '78%', '100%', '94%', '88%', '62%']

/** 章节加载中的正文占位：保持版面高度，避免空白或文字跳动。 */
export function ReaderSkeleton({ label = '正在加载章节…' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="animate-pulse">
      <span className="sr-only">{label}</span>
      <div aria-hidden className="mb-8 border-b border-current/10 pb-6">
        <div className="h-7 w-2/5 rounded-md bg-current opacity-15" />
        <div className="mt-3 h-4 w-1/5 rounded bg-current opacity-10" />
      </div>
      <div aria-hidden className="space-y-4">
        {LINE_WIDTHS.map((width, index) => (
          <div key={index} className="h-[1em] rounded bg-current opacity-10" style={{ width }} />
        ))}
      </div>
    </div>
  )
}

/** 书目索引加载中/失败时的整页状态，使用阅读主题配色，避免先闪一下站点背景。 */
export function ReaderLoadingScreen({ theme, error }: { theme: BookTheme; error?: string | null }) {
  useSystemColorScheme()
  const style = getBookThemeStyle(theme)

  return (
    <div className="h-full min-h-0 overflow-hidden" style={style}>
      <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8 sm:py-10">
        {error ? (
          <p role="alert" className="text-destructive py-10 text-center text-sm">
            {error}
          </p>
        ) : (
          <ReaderSkeleton label="正在加载书目…" />
        )}
      </div>
    </div>
  )
}
