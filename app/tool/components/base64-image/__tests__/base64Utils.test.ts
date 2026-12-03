import { describe, it, expect } from 'vitest'
import {
  detectImageMime,
  parseBase64Input,
  stripDataUrlPrefix,
  getExtensionFromDataUrl,
  formatBytes,
} from '../base64Utils'

describe('base64Utils', () => {
  it('detects mime from magic bytes', () => {
    expect(detectImageMime('iVBORw0KGgoAAA')).toBe('image/png')
    expect(detectImageMime('/9j/4AAQ')).toBe('image/jpeg')
    expect(detectImageMime('R0lGODlh')).toBe('image/gif')
    expect(detectImageMime('PHN2ZyB4')).toBe('image/svg+xml')
  })

  it('parses raw base64 and data URLs, tolerating whitespace', () => {
    expect(parseBase64Input('/9j/4AAQ\nSkZJ')).toBe('data:image/jpeg;base64,/9j/4AAQSkZJ')
    expect(parseBase64Input('data:image/gif;base64,R0lG OD==')).toBe(
      'data:image/gif;base64,R0lGOD=='
    )
  })

  it('rejects invalid input', () => {
    expect(parseBase64Input('')).toBeNull()
    expect(parseBase64Input('not base64!')).toBeNull()
    expect(parseBase64Input('data:image/png;base64,@@@')).toBeNull()
  })

  it('strips prefix and derives extension', () => {
    expect(stripDataUrlPrefix('data:image/png;base64,AAA')).toBe('AAA')
    expect(stripDataUrlPrefix('AAA')).toBe('AAA')
    expect(getExtensionFromDataUrl('data:image/jpeg;base64,x')).toBe('jpg')
    expect(getExtensionFromDataUrl('data:image/svg+xml;base64,x')).toBe('svg')
  })

  it('formats bytes', () => {
    expect(formatBytes(500)).toBe('500 B')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(3 * 1024 * 1024)).toBe('3.0 MB')
  })
})
