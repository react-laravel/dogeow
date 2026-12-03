import { describe, expect, it, vi } from 'vitest'

vi.mock('../image-upload', () => ({ uploadFn: vi.fn() }))

import { suggestionItems } from '../slash-command'

describe('slash command items', () => {
  it('uses Chinese titles and drops the unrelated feedback entry', () => {
    const titles = suggestionItems.map(item => item.title)
    expect(titles).toEqual(
      expect.arrayContaining(['正文', '一级标题', '待办清单', '图片', '代码块'])
    )
    expect(titles).not.toContain('Send Feedback')
  })

  it('keeps English and pinyin-initial search terms for quick filtering', () => {
    const heading = suggestionItems.find(item => item.title === '一级标题')
    expect(heading?.searchTerms).toEqual(expect.arrayContaining(['h1', 'heading', 'bt']))
    const image = suggestionItems.find(item => item.title === '图片')
    expect(image?.searchTerms).toEqual(expect.arrayContaining(['image', 'tp']))
  })
})
