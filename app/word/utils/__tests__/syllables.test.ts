import { describe, expect, it } from 'vitest'
import { syllabify } from '../syllables'

describe('syllabify', () => {
  it('splits a word by syllables', () => {
    expect(syllabify('institute')).toBe('in-sti-tute')
  })

  it('splits every word of a phrase', () => {
    expect(syllabify('institute building')).toBe('in-sti-tute build-ing')
  })

  it('keeps short words unchanged', () => {
    expect(syllabify('cat')).toBe('cat')
  })

  it('supports a custom separator', () => {
    expect(syllabify('institute', '·')).toBe('in·sti·tute')
  })
})
