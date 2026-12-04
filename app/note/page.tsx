'use client'

import './note-styles.css'
import { useState, useEffect, useMemo, useRef } from 'react'
import { usePathname } from 'next/navigation'
import useSWR from 'swr'
import { get } from '@/lib/api'
import { logger } from '@/lib/logger'
import { List, Network, Plus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { NoteSectionHeader } from './components/NoteSectionHeader'
import { NoteSearchField } from './components/NoteSearchField'
import {
  NOTE_SORT_OPTIONS,
  collectNoteCategories,
  collectNoteTags,
  parseNoteListFilters,
  type NoteCategoryFilter,
  filterNotes,
  sortNotes,
  type NoteSortKey,
} from './utils/noteListFilter'
import { toast } from 'sonner'
import { PageContainer } from '@/components/layout'
import GraphView from './components/GraphView'
import { normalizeNotes } from './utils/api'
import { getWikiGraph } from '@/lib/api/wiki'
import type { Note } from './types/note'
import NoteLoadingSkeleton from './components/NoteLoadingSkeleton'
import NoteEmptyState from './components/NoteEmptyState'
import NoteCard from './components/NoteCard'
import NotePageGraphToolbar from './components/NotePageGraphToolbar'

type ViewMode = 'list' | 'graph'

const NOTE_VIEW_MODE_KEY = 'dogeow-note-view-mode'

function readStoredViewMode(): ViewMode {
  if (typeof window === 'undefined') return 'list'
  try {
    const stored = sessionStorage.getItem(NOTE_VIEW_MODE_KEY)
    return stored === 'graph' || stored === 'list' ? stored : 'list'
  } catch {
    return 'list'
  }
}

function readInitialListFilters() {
  if (typeof window === 'undefined') return { tagId: null, categoryFilter: null }
  return parseNoteListFilters(window.location.search)
}

async function fetchNotesList(): Promise<Note[]> {
  const data = await get<Note[] | { notes: Note[] }>('/notes', { handleError: false })
  return normalizeNotes<Note>(data)
}

function ViewModeSwitch({
  viewMode,
  onChangeMode,
  listCount,
  graphCount,
}: {
  viewMode: ViewMode
  onChangeMode: (mode: ViewMode) => void
  listCount: number
  graphCount: number
}) {
  return (
    <div
      className="border-border bg-muted/40 grid min-w-0 grid-cols-2 gap-1 rounded-xl border p-1"
      role="tablist"
      aria-label="视图切换"
      onKeyDown={event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        const next =
          event.key === 'Home'
            ? 'list'
            : event.key === 'End'
              ? 'graph'
              : viewMode === 'list'
                ? 'graph'
                : 'list'
        onChangeMode(next)
        event.currentTarget.querySelector<HTMLButtonElement>(`[data-view="${next}"]`)?.focus()
      }}
    >
      <button
        type="button"
        role="tab"
        data-view="list"
        aria-controls="note-list-panel"
        tabIndex={viewMode === 'list' ? 0 : -1}
        aria-selected={viewMode === 'list'}
        onClick={() => onChangeMode('list')}
        className={`flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm whitespace-nowrap transition-colors ${
          viewMode === 'list'
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <List className="hidden size-4 shrink-0 min-[380px]:block" />
        <span>
          列表{' '}
          <span className="text-xs tabular-nums opacity-75">
            {listCount > 999 ? '999+' : listCount}
          </span>
        </span>
      </button>
      <button
        type="button"
        role="tab"
        data-view="graph"
        aria-controls="note-graph-panel"
        tabIndex={viewMode === 'graph' ? 0 : -1}
        aria-selected={viewMode === 'graph'}
        onClick={() => onChangeMode('graph')}
        className={`flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm whitespace-nowrap transition-colors ${
          viewMode === 'graph'
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Network className="hidden size-4 shrink-0 min-[380px]:block" />
        <span>
          图谱{' '}
          <span className="text-xs tabular-nums opacity-75">
            {graphCount > 999 ? '999+' : graphCount}
          </span>
        </span>
      </button>
    </div>
  )
}

export default function NotePage() {
  const pathname = usePathname()
  const [viewMode, setViewMode] = useState<ViewMode>(() => readStoredViewMode())
  const [graphQuery, setGraphQuery] = useState<string>('')
  const [listQuery, setListQuery] = useState('')
  const [sortKey, setSortKey] = useState<NoteSortKey>('updated')
  // 支持从详情页、标签页、分类页的链接带筛选参数进入（/note?tag=1、/note?category=2）
  const [activeTagId, setActiveTagId] = useState<number | null>(
    () => readInitialListFilters().tagId
  )
  const [categoryFilter, setCategoryFilter] = useState<NoteCategoryFilter>(
    () => readInitialListFilters().categoryFilter
  )

  const graphNewNodeRef = useRef<(() => void) | null>(null)
  const graphCreateLinkRef = useRef<(() => void) | null>(null)

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode)
    try {
      sessionStorage.setItem(NOTE_VIEW_MODE_KEY, mode)
    } catch {
      // ignore storage failures
    }
  }

  const notesKey = pathname === '/note' ? '/notes' : null
  const {
    data: notes = [],
    isLoading: loading,
    error: notesError,
  } = useSWR<Note[]>(notesKey, fetchNotesList, {
    revalidateOnFocus: false,
  })

  useEffect(() => {
    if (notesError) {
      logger.error('获取笔记列表失败:', notesError)
      toast.error('无法加载笔记列表')
    }
  }, [notesError])

  const { data: graphNodeCount = 0, mutate: mutateGraphCount } = useSWR(
    'notes/graph-node-count',
    async () => {
      const graphData = await getWikiGraph()
      return graphData.nodes.length
    },
    { revalidateOnFocus: false }
  )

  useEffect(() => {
    if (viewMode === 'graph') {
      void mutateGraphCount()
    }
  }, [viewMode, mutateGraphCount])

  const sortedNotes = useMemo(
    () => (Array.isArray(notes) ? sortNotes(notes, sortKey) : []),
    [notes, sortKey]
  )

  const noteCount = sortedNotes.length
  const allTags = useMemo(() => collectNoteTags(sortedNotes), [sortedNotes])
  // 当前选中的标签可能已被删除
  const effectiveTagId = allTags.some(tag => tag.id === activeTagId) ? activeTagId : null
  const allCategories = useMemo(() => collectNoteCategories(sortedNotes), [sortedNotes])
  const hasUncategorized = sortedNotes.some(note => !note.category)
  const effectiveCategory =
    categoryFilter === 'none' || allCategories.some(category => category.id === categoryFilter)
      ? categoryFilter
      : null
  const isFiltering =
    Boolean(listQuery.trim()) || effectiveTagId !== null || effectiveCategory !== null

  const visibleNotes = useMemo(
    () => filterNotes(sortedNotes, listQuery, effectiveTagId, effectiveCategory),
    [sortedNotes, listQuery, effectiveTagId, effectiveCategory]
  )

  // 列表视图下按 "/" 快速聚焦搜索框（输入框内不拦截）
  useEffect(() => {
    if (viewMode !== 'list') return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      const input = document.querySelector<HTMLInputElement>('input[aria-label="搜索笔记"]')
      if (!input) return
      event.preventDefault()
      input.focus()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [viewMode])
  const graph = viewMode === 'graph'

  return (
    <PageContainer
      className={
        graph ? 'flex h-full min-h-0 min-w-0 flex-col py-3 sm:py-5' : 'min-w-0 py-3 sm:py-5'
      }
    >
      <NoteSectionHeader
        className="sticky top-0 z-20 -mx-[var(--page-gutter)] bg-background/70 px-[var(--page-gutter)] pb-1 backdrop-blur-xl"
        title="我的笔记"
        action={
          <ViewModeSwitch
            viewMode={viewMode}
            onChangeMode={handleViewModeChange}
            listCount={noteCount}
            graphCount={graphNodeCount}
          />
        }
      >
        <div
          className={
            graph
              ? 'flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center'
              : 'flex min-w-0 items-center gap-3'
          }
        >
          <NoteSearchField
            value={graph ? graphQuery : listQuery}
            onChange={graph ? setGraphQuery : setListQuery}
            label={graph ? '搜索图谱节点' : '搜索笔记'}
            placeholder={graph ? '搜索节点、标签或摘要' : '搜索标题、正文、标签'}
          />
          {graph ? (
            <NotePageGraphToolbar
              onNewNode={() => graphNewNodeRef.current?.()}
              onCreateLink={() => graphCreateLinkRef.current?.()}
            />
          ) : (
            <Button asChild className="h-11 rounded-xl shadow-none sm:w-auto">
              <Link href="/note/new">
                <Plus className="size-4" />
                新建笔记
              </Link>
            </Button>
          )}
        </div>
      </NoteSectionHeader>
      {graph ? (
        <section
          id="note-graph-panel"
          role="tabpanel"
          aria-label="图谱视图"
          className="min-h-0 flex-1"
        >
          <GraphView
            query={graphQuery}
            onNewNodeRef={graphNewNodeRef}
            onCreateLinkRef={graphCreateLinkRef}
          />
        </section>
      ) : (
        <section id="note-list-panel" role="tabpanel" aria-label="列表视图">
          {allTags.length > 0 && (
            <div
              className="-mx-[var(--page-gutter)] mb-3 flex gap-2 overflow-x-auto px-[var(--page-gutter)] pb-1 [scrollbar-width:none]"
              role="group"
              aria-label="按标签筛选"
            >
              {[{ id: null, name: '全部', color: null, count: noteCount }, ...allTags].map(tag => {
                const active = effectiveTagId === tag.id
                return (
                  <button
                    key={tag.id ?? 'all'}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveTagId(active ? null : tag.id)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors ${
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background/60 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tag.id !== null && (
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: tag.color || 'var(--primary)' }}
                      />
                    )}
                    {tag.name}
                    <span className="tabular-nums opacity-70">{tag.count}</span>
                  </button>
                )
              })}
            </div>
          )}
          <div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span aria-live="polite">
              {loading
                ? '正在加载笔记…'
                : isFiltering
                  ? `找到 ${visibleNotes.length} 篇笔记`
                  : `共 ${noteCount} 篇笔记`}
            </span>
            <div className="flex items-center gap-1">
              {allCategories.length > 0 && (
                <label className="flex min-w-0 items-center gap-1">
                  <span className="sr-only">按分类筛选</span>
                  <select
                    value={effectiveCategory ?? ''}
                    onChange={event => {
                      const value = event.target.value
                      setCategoryFilter(
                        value === '' ? null : value === 'none' ? 'none' : Number(value)
                      )
                    }}
                    className="h-8 max-w-32 cursor-pointer truncate rounded-lg border border-transparent bg-transparent px-1 text-xs text-muted-foreground hover:border-border focus-visible:border-ring focus-visible:outline-none"
                  >
                    <option value="">全部分类</option>
                    {allCategories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                    {hasUncategorized && <option value="none">未分类</option>}
                  </select>
                </label>
              )}
              <label className="flex items-center gap-1">
                <span className="sr-only">排序方式</span>
                <select
                  value={sortKey}
                  onChange={event => setSortKey(event.target.value as NoteSortKey)}
                  className="h-8 cursor-pointer rounded-lg border border-transparent bg-transparent px-1 text-xs text-muted-foreground hover:border-border focus-visible:border-ring focus-visible:outline-none"
                >
                  {NOTE_SORT_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          {loading ? (
            <NoteLoadingSkeleton />
          ) : noteCount === 0 ? (
            <NoteEmptyState />
          ) : visibleNotes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-5 py-12 text-center">
              <p className="text-sm font-medium">没有找到相关笔记</p>
              <p className="mt-2 text-xs text-muted-foreground">试试其他关键词，或查看全部笔记。</p>
              <Button
                variant="ghost"
                className="mt-3"
                onClick={() => {
                  setListQuery('')
                  setActiveTagId(null)
                  setCategoryFilter(null)
                }}
              >
                清空筛选
              </Button>
            </div>
          ) : (
            <div
              className="grid gap-3 md:grid-cols-2 xl:grid-cols-3"
              role="list"
              aria-label="笔记列表"
            >
              {visibleNotes.map(note => (
                <div key={note.id} role="listitem" className="min-w-0">
                  <NoteCard note={note} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </PageContainer>
  )
}
