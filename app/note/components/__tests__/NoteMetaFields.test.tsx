import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SWRConfig } from 'swr'
import { useState } from 'react'
import { NoteMetaFields, addNoteTag, MAX_NOTE_TAGS } from '../NoteMetaFields'

const { mockGet } = vi.hoisted(() => ({ mockGet: vi.fn() }))
vi.mock('@/lib/api', () => ({ get: mockGet }))

const categories = [
  { id: 1, name: '工作' },
  { id: 2, name: '生活' },
]
const allTags = [
  { id: 10, name: 'React', color: '#61dafb' },
  { id: 11, name: '随笔' },
]

function Harness({
  initialTags = [],
  initialCategory = null,
  onChange = vi.fn(),
}: {
  initialTags?: string[]
  initialCategory?: number | null
  onChange?: (value: { tags: string[]; categoryId: number | null }) => void
}) {
  const [tags, setTags] = useState(initialTags)
  const [categoryId, setCategoryId] = useState<number | null>(initialCategory)
  return (
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <NoteMetaFields
        categoryId={categoryId}
        tags={tags}
        onCategoryChange={value => {
          setCategoryId(value)
          onChange({ tags, categoryId: value })
        }}
        onTagsChange={value => {
          setTags(value)
          onChange({ tags: value, categoryId })
        }}
      />
    </SWRConfig>
  )
}

describe('addNoteTag', () => {
  it('trims, strips a leading # and ignores case-insensitive duplicates', () => {
    expect(addNoteTag([], '  #前端 ')).toEqual(['前端'])
    const tags = ['React']
    expect(addNoteTag(tags, 'react')).toBe(tags)
    expect(addNoteTag(tags, '   ')).toBe(tags)
  })

  it('stops at the tag limit', () => {
    const full = Array.from({ length: MAX_NOTE_TAGS }, (_, index) => `t${index}`)
    expect(addNoteTag(full, 'new')).toBe(full)
  })
})

describe('NoteMetaFields', () => {
  beforeEach(() => {
    mockGet.mockImplementation((url: string) =>
      Promise.resolve(url === '/notes/categories' ? categories : allTags)
    )
  })

  it('lets the user pick and clear a category', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    const select = screen.getByLabelText('分类')
    await screen.findByRole('option', { name: '生活' })

    fireEvent.change(select, { target: { value: '2' } })
    expect(onChange).toHaveBeenLastCalledWith({ tags: [], categoryId: 2 })

    fireEvent.change(select, { target: { value: '' } })
    expect(onChange).toHaveBeenLastCalledWith({ tags: [], categoryId: null })
  })

  it('keeps an option for a category that no longer exists', async () => {
    render(<Harness initialCategory={99} />)
    expect(await screen.findByRole('option', { name: '（已删除的分类）' })).toBeInTheDocument()
  })

  it('adds tags with Enter or comma and removes them with Backspace or the remove button', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    const input = screen.getByLabelText('添加标签')

    await user.type(input, '读书{Enter}')
    await user.type(input, '灵感,')
    expect(onChange).toHaveBeenLastCalledWith({ tags: ['读书', '灵感'], categoryId: null })

    await user.type(input, '{Backspace}')
    expect(onChange).toHaveBeenLastCalledWith({ tags: ['读书'], categoryId: null })

    await user.click(screen.getByRole('button', { name: '移除标签 读书' }))
    expect(onChange).toHaveBeenLastCalledWith({ tags: [], categoryId: null })
  })

  it('suggests existing tags that are not selected yet', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Harness initialTags={['随笔']} onChange={onChange} />)
    await screen.findByLabelText('添加标签')
    await user.click(screen.getByLabelText('添加标签'))

    const listbox = await screen.findByRole('listbox', { name: '已有标签' })
    expect(listbox).toHaveTextContent('React')
    expect(listbox).not.toHaveTextContent('随笔')

    fireEvent.mouseDown(screen.getByRole('option', { name: 'React' }))
    expect(onChange).toHaveBeenLastCalledWith({ tags: ['随笔', 'React'], categoryId: null })
  })
})
