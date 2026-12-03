import { describe, expect, it } from 'vitest'
import {
  getVolumeParagraphDisplay,
  isNarratableParagraph,
  splitVolumeParagraphs,
} from '../volumeParagraphs'

describe('splitVolumeParagraphs', () => {
  it('keeps whitespace-only parts so pair indexes stay stable', () => {
    const paragraphs = splitVolumeParagraphs('标题\n\n  \n\n正文一段\n\n\n结尾')
    expect(paragraphs).toEqual(['标题', '  ', '正文一段', '结尾'])
    expect(paragraphs.map(isNarratableParagraph)).toEqual([true, false, true, true])
  })

  it('drops empty strings created by leading or trailing breaks', () => {
    expect(splitVolumeParagraphs('\n\n只有一段\n\n')).toEqual(['只有一段'])
  })

  it('splits Windows CRLF text into the same paragraphs as Unix text', () => {
    const unix = '一件小事\n\n  \n\n  我从乡下跑到京城里。\n\n  （一九二○年七月。）'
    const windows = unix.replace(/\n/g, '\r\n')
    expect(splitVolumeParagraphs(windows)).toEqual(splitVolumeParagraphs(unix))
    expect(splitVolumeParagraphs(windows)).toHaveLength(4)
  })
})

describe('getVolumeParagraphDisplay', () => {
  it('hides whitespace-only spacer paragraphs', () => {
    expect(getVolumeParagraphDisplay('  \u3000 ', 1)).toBeNull()
  })

  it('hides a first paragraph that only repeats the chapter title', () => {
    expect(getVolumeParagraphDisplay('一件 小事', 0, '一件小事')).toBeNull()
    expect(getVolumeParagraphDisplay('一件小事', 3, '一件小事')).toEqual({
      text: '一件小事',
      offset: 0,
    })
  })

  it('strips source indentation and reports the offset for narration highlights', () => {
    expect(getVolumeParagraphDisplay('\u3000\u3000我从乡下跑到京城里。  ', 2, '一件小事')).toEqual({
      text: '我从乡下跑到京城里。',
      offset: 2,
    })
  })
})
