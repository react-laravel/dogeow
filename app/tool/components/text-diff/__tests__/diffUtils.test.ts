import { describe, it, expect } from 'vitest'
import { buildSplitLines, buildInlineLines, countDiffStats, keepSpace } from '../diffUtils'

describe('diffUtils', () => {
  it('pairs a modified line side by side', () => {
    const lines = buildSplitLines('a\nb\nc', 'a\nB\nc')
    expect(lines).toEqual([
      { left: 'a', right: 'a', type: 'same' },
      { left: 'b', right: 'B', type: 'change' },
      { left: 'c', right: 'c', type: 'same' },
    ])
    expect(countDiffStats(lines)).toEqual({ added: 1, removed: 1 })
  })

  it('marks pure additions and removals', () => {
    expect(buildSplitLines('a', 'a\nb')).toContainEqual({ left: null, right: 'b', type: 'add' })
    const removed = buildSplitLines('a\nb\nc', 'a\nX')
    expect(countDiffStats(removed)).toEqual({ added: 1, removed: 2 })
    expect(removed.some(l => l.type === 'remove' && l.right === null)).toBe(true)
  })

  it('ignores a missing trailing newline on the last line', () => {
    const lines = buildSplitLines('a\nsame', 'a\nsame\nnew')
    expect(countDiffStats(lines)).toEqual({ added: 1, removed: 0 })
  })

  it('builds word-level inline diff', () => {
    const [line] = buildInlineLines('hello world', 'hello there')
    expect(line.parts.some(p => p.type === 'remove' && p.value === 'world')).toBe(true)
    expect(line.parts.some(p => p.type === 'add' && p.value === 'there')).toBe(true)
  })

  it('adds space between Chinese and latin', () => {
    expect(keepSpace('中文abc中')).toBe('中文 abc 中')
  })
})
