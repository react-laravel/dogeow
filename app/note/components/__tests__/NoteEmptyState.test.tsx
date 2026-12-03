import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import NoteEmptyState from '../NoteEmptyState'

describe('NoteEmptyState', () => {
  it('should render with default title and description', () => {
    render(<NoteEmptyState />)

    expect(screen.getByText('暂无笔记')).toBeInTheDocument()
    expect(screen.getByText('记录想法、清单和灵感，写下你的第一篇笔记吧')).toBeInTheDocument()
  })

  it('offers a call to action that links to the new note page', () => {
    render(<NoteEmptyState />)

    expect(screen.getByRole('link', { name: '写第一篇笔记' })).toHaveAttribute('href', '/note/new')
  })
})
