'use client'

import { useTranslation } from '@/hooks/useTranslation'
import { configs } from '@/app/configs'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { PageContainer, PageHeader } from '@/components/layout'
import { BookOpen } from 'lucide-react'
import { BookCover } from '@/app/book/components/BookCover'
import type { BookCatalogEntry } from '@/app/book/utils/registry'
import {
  getBookProgress,
  sortByRecent,
  useReadingHistory,
  type ReadingHistoryEntry,
} from '@/app/book/utils/readingHistory'
import { cn } from '@/lib/helpers'

type ShelfFilter = 'all' | 'reading'

function ReadingProgress({ entry }: { entry: ReadingHistoryEntry }) {
  const percent = Math.round(getBookProgress(entry) * 100)
  return (
    <div className="mt-2 space-y-1">
      <p className="text-muted-foreground truncate text-xs">读到 {entry.chapterTitle}</p>
      <div className="flex items-center gap-2">
        <div
          role="progressbar"
          aria-label="全书进度"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="bg-foreground/10 h-1 flex-1 overflow-hidden rounded-full"
        >
          <div className="bg-primary h-full rounded-full" style={{ width: `${percent}%` }} />
        </div>
        <span className="text-muted-foreground shrink-0 text-[11px] tabular-nums">
          {entry.chapterIndex + 1}/{entry.chapterCount} 章
        </span>
      </div>
    </div>
  )
}

export default function BookPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const history = useReadingHistory()
  const [filter, setFilter] = useState<ShelfFilter>('all')

  const books = useMemo(() => {
    return (configs.books as BookCatalogEntry[]).map(book => ({
      ...book,
      name: t(book.nameKey, book.fallbackTitle ?? book.id),
      description: t(book.descriptionKey, ''),
    }))
  }, [t])

  const recent = useMemo(() => {
    const byId = new Map(books.map(book => [book.id, book]))
    return sortByRecent(history).flatMap(entry => {
      const book = byId.get(entry.bookId)
      return book ? [{ book, entry }] : []
    })
  }, [books, history])

  const lastRead = recent[0]
  const visibleBooks = filter === 'reading' ? recent.map(item => item.book) : books

  return (
    <PageContainer>
      <PageHeader
        title={t('nav.book', '电子书')}
        description={t('book.select_description', '选择一本好书开始阅读')}
      />

      {lastRead ? (
        <section aria-labelledby="book-continue-heading" className="mb-6">
          <h2 id="book-continue-heading" className="text-muted-foreground mb-2 text-sm font-medium">
            继续阅读
          </h2>
          <button
            type="button"
            onClick={() => router.push(lastRead.book.href)}
            aria-label={`继续阅读《${lastRead.book.name}》：${lastRead.entry.chapterTitle}`}
            className="border-border/60 bg-card hover:bg-accent/40 focus-visible:ring-ring flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none sm:p-5"
          >
            <BookCover
              bookId={lastRead.book.id}
              fallbackIcon={lastRead.book.icon}
              color={lastRead.book.color}
            />
            <div className="min-w-0 flex-1">
              <p className="text-foreground text-lg font-semibold">{lastRead.book.name}</p>
              <ReadingProgress entry={lastRead.entry} />
              <span className="bg-primary text-primary-foreground mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium">
                <BookOpen className="h-3.5 w-3.5" />
                继续阅读
              </span>
            </div>
          </button>
        </section>
      ) : null}

      <section aria-label={t('nav.book', '电子书')}>
        {recent.length > 0 ? (
          <div role="group" aria-label="书架筛选" className="mb-3 flex gap-2">
            {(
              [
                ['all', `全部 ${books.length}`],
                ['reading', `在读 ${recent.length}`],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  'focus-visible:ring-ring h-9 rounded-full border px-4 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
                  filter === value
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border text-muted-foreground hover:bg-accent'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleBooks.map(book => {
            const entry = history[book.id]
            return (
              <button
                key={book.id}
                type="button"
                onClick={() => router.push(book.href)}
                className="group border-border/60 bg-card hover:border-border hover:bg-accent/40 flex items-start gap-4 rounded-xl border p-4 text-left transition-all hover:scale-[0.98] active:scale-[0.97] sm:p-5"
              >
                <BookCover bookId={book.id} fallbackIcon={book.icon} color={book.color} />
                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className="text-foreground text-base font-medium">{book.name}</h2>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {book.description}
                  </p>
                  {entry ? (
                    <ReadingProgress entry={entry} />
                  ) : (
                    <div className="text-muted-foreground mt-2 flex items-center gap-1 text-xs opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                      <BookOpen className="h-3 w-3" />
                      <span>{t('book.start_reading', '开始阅读')}</span>
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </PageContainer>
  )
}
