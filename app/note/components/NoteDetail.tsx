'use client'

import useSWR from 'swr'
import Link from 'next/link'
import { get } from '@/lib/api'
import { useParams } from 'next/navigation'
import { AlertCircle, FolderTree, Hash } from 'lucide-react'
import { PageContainer } from '@/components/layout'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { EmptyState } from '@/components/ui/empty-state'
import { normalizeNote } from '../utils/api'
import { renderNoteDetailContent } from '../utils/noteContentRenderer'
import { formatNoteDate } from '../utils/noteDateFormat'
import { useNoteDelete } from '../hooks/useNoteDelete'
import { NoteDetailHeader } from './NoteDetailHeader'

interface Note {
  id: number
  title: string
  content: string
  content_markdown?: string
  updated_at: string
  is_draft: boolean
  category?: { id: number; name: string } | null
  tags?: { id: number; name: string; color?: string | null }[]
}

export default function NoteDetail() {
  const params = useParams()
  const id = params?.id
  const { data: noteResponse, error } = useSWR<Note | { note: Note }>(
    id ? `/notes/${id}` : null,
    get
  )

  const note = normalizeNote<Note>(noteResponse)
  const { handleDelete } = useNoteDelete(id)

  if (error) {
    return (
      <PageContainer maxWidth="4xl">
        <EmptyState
          icon={<AlertCircle className="h-10 w-10 text-red-500" />}
          title="加载失败"
          description="无法加载笔记内容，请稍后重试。"
          primaryAction={{ label: '返回列表', onClick: () => window.history.back() }}
        />
      </PageContainer>
    )
  }

  if (!note) {
    return (
      <PageContainer maxWidth="4xl">
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      </PageContainer>
    )
  }

  const displayTitle = note.title || '(无标题)'

  return (
    <PageContainer maxWidth="4xl">
      <NoteDetailHeader
        title={displayTitle}
        isDraft={note.is_draft}
        noteId={id}
        onDelete={handleDelete}
      />
      <div className="text-muted-foreground mb-5 flex flex-wrap items-center gap-2 text-left text-xs">
        <span>更新于 {formatNoteDate(note.updated_at)}</span>
        {(note.category || Boolean(note.tags?.length)) && (
          <ul className="flex min-w-0 flex-wrap gap-1.5" aria-label="分类与标签">
            {note.category && (
              <li>
                <Link
                  href={`/note?category=${note.category.id}`}
                  className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex h-7 items-center gap-1 rounded-full px-2.5"
                >
                  <FolderTree aria-hidden className="size-3" />
                  {note.category.name}
                </Link>
              </li>
            )}
            {note.tags?.map(tag => (
              <li key={tag.id}>
                <Link
                  href={`/note?tag=${tag.id}`}
                  className="bg-muted hover:text-foreground inline-flex h-7 items-center gap-1 rounded-full px-2.5"
                >
                  <Hash aria-hidden className="size-3" />
                  {tag.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <article className="min-w-0 max-w-none overflow-x-auto rounded-2xl border border-border/70 bg-card p-4 sm:p-6">
        {renderNoteDetailContent(note)}
      </article>
    </PageContainer>
  )
}
