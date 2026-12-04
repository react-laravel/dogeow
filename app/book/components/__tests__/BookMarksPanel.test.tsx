import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { BookMarksPanel, sortMarksByReadingOrder } from '../BookMarksPanel'
import type { BookMark } from '@/app/book/utils/bookMarks'

const createPositionMark = (overrides: Partial<BookMark> = {}): BookMark => ({
  id: 'mark-1',
  bookId: 'luxun',
  kind: 'position',
  chapterId: '0-0',
  chapterTitle: '第一回',
  scrollTop: 120,
  pairIndex: 3,
  excerpt: '',
  note: '',
  createdAt: Date.now(),
  ...overrides,
})

const createCollectionMark = (overrides: Partial<BookMark> = {}): BookMark => ({
  id: 'mark-2',
  bookId: 'luxun',
  kind: 'collection',
  chapterId: '0-0',
  chapterTitle: '第一回',
  scrollTop: 120,
  pairIndex: null,
  excerpt: 'selected text',
  note: '',
  createdAt: Date.now(),
  ...overrides,
})

describe('BookMarksPanel', () => {
  it('renders position panel when open', () => {
    render(
      <BookMarksPanel
        kind="position"
        open={true}
        onOpenChange={vi.fn()}
        marks={[]}
        onJump={vi.fn()}
        onRemove={vi.fn()}
      />
    )
    expect(screen.getByText('书签')).toBeInTheDocument()
    expect(screen.queryByText('收藏')).not.toBeInTheDocument()
  })

  it('renders collection panel when open', () => {
    render(
      <BookMarksPanel
        kind="collection"
        open={true}
        onOpenChange={vi.fn()}
        marks={[]}
        onJump={vi.fn()}
        onRemove={vi.fn()}
      />
    )
    expect(screen.getByText('收藏')).toBeInTheDocument()
    expect(screen.queryByText('书签')).not.toBeInTheDocument()
  })

  it('does not render dialog content when closed', () => {
    render(
      <BookMarksPanel
        kind="position"
        open={false}
        onOpenChange={vi.fn()}
        marks={[]}
        onJump={vi.fn()}
        onRemove={vi.fn()}
      />
    )
    expect(screen.queryByText('书签')).not.toBeInTheDocument()
  })

  it('renders position bookmarks only in position panel', () => {
    render(
      <BookMarksPanel
        kind="position"
        open={true}
        onOpenChange={vi.fn()}
        marks={[createPositionMark(), createCollectionMark()]}
        onJump={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    expect(screen.getByText('第一回')).toBeInTheDocument()
    expect(screen.queryByText('selected text')).not.toBeInTheDocument()
  })

  it('renders collections only in collection panel', () => {
    render(
      <BookMarksPanel
        kind="collection"
        open={true}
        onOpenChange={vi.fn()}
        marks={[createPositionMark(), createCollectionMark()]}
        onJump={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    expect(screen.getByText('selected text')).toBeInTheDocument()
    expect(screen.getAllByText('第一回')).toHaveLength(1)
  })

  it('calls onJump and onOpenChange when bookmark is clicked', () => {
    const onJump = vi.fn()
    const onOpenChange = vi.fn()
    const mark = createPositionMark()

    render(
      <BookMarksPanel
        kind="position"
        open={true}
        onOpenChange={onOpenChange}
        marks={[mark]}
        onJump={onJump}
        onRemove={vi.fn()}
      />
    )

    fireEvent.click(screen.getByText('第一回'))
    expect(onJump).toHaveBeenCalledWith(mark)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('calls onAddCurrent from position panel', () => {
    const onAddCurrent = vi.fn()

    render(
      <BookMarksPanel
        kind="position"
        open={true}
        onOpenChange={vi.fn()}
        marks={[]}
        onJump={vi.fn()}
        onRemove={vi.fn()}
        onAddCurrent={onAddCurrent}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: '记录当前位置' }))
    expect(onAddCurrent).toHaveBeenCalled()
  })
})

it('filters collections by excerpt and keeps removal separate from navigation', () => {
  const onJump = vi.fn(),
    onRemove = vi.fn()
  render(
    <BookMarksPanel
      kind="collection"
      open
      onOpenChange={vi.fn()}
      marks={[
        createCollectionMark({ id: 'one', excerpt: '窗前的一段文字' }),
        createCollectionMark({ id: 'two', chapterTitle: '第二回', excerpt: '雨后的院子' }),
      ]}
      onJump={onJump}
      onRemove={onRemove}
    />
  )
  fireEvent.change(screen.getByRole('textbox', { name: '搜索收藏' }), { target: { value: '雨后' } })
  expect(screen.queryByText('窗前的一段文字')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '删除收藏：第二回' }))
  expect(onRemove).toHaveBeenCalledWith('two')
  expect(onJump).not.toHaveBeenCalled()
})

describe('bookmark reading order', () => {
  it('sorts by chapter position, then paragraph', () => {
    const marks = [
      createPositionMark({ id: 'c', chapterId: '1-0', pairIndex: 2 }),
      createPositionMark({ id: 'a', chapterId: '0-0', pairIndex: 9 }),
      createPositionMark({ id: 'b', chapterId: '1-0', pairIndex: 0 }),
      createPositionMark({ id: 'x', chapterId: 'gone', pairIndex: 0 }),
    ]
    expect(sortMarksByReadingOrder(marks, ['0-0', '1-0']).map(mark => mark.id)).toEqual([
      'a',
      'b',
      'c',
      'x',
    ])
  })

  it('lists marks in reading order and flags the current chapter', () => {
    render(
      <BookMarksPanel
        kind="position"
        open
        onOpenChange={vi.fn()}
        marks={[
          createPositionMark({ id: 'late', chapterId: '1-0', chapterTitle: '第二回' }),
          createPositionMark({ id: 'early', chapterId: '0-0', chapterTitle: '第一回' }),
        ]}
        chapterOrder={['0-0', '1-0']}
        currentChapterId="1-0"
        onJump={vi.fn()}
        onRemove={vi.fn()}
      />
    )
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('第一回')
    expect(items[0]).not.toHaveTextContent('本章')
    expect(items[1]).toHaveTextContent('第二回')
    expect(items[1]).toHaveTextContent('本章')
  })
})
