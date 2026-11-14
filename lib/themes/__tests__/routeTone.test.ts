import { describe, expect, it } from 'vitest'
import { getRouteTone } from '../routeTone'

describe('getRouteTone', () => {
  it('maps a top-level module route to its tone', () => {
    expect(getRouteTone('/note')).toBe('grape')
    expect(getRouteTone('/thing')).toBe('pink')
  })

  it('uses the first segment for nested routes', () => {
    expect(getRouteTone('/word/books/12')).toBe('sky')
  })

  it('returns undefined for the home page, unknown routes and missing pathname', () => {
    expect(getRouteTone('/')).toBeUndefined()
    expect(getRouteTone('/unknown')).toBeUndefined()
    expect(getRouteTone(null)).toBeUndefined()
  })
})
