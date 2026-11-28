import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FestivalOrnament } from '../FestivalOrnament'

const THEMES = [
  'newyear',
  'laba',
  'xiaonian',
  'spring',
  'lantern',
  'valentine',
  'mother',
  'children',
  'father',
  'dragonboat',
  'qixi',
  'midautumn',
  'midautumn-day',
  'chongyang',
  'national',
  'halloween',
  'christmas',
]

describe('holiday ornaments', () => {
  it('draws a different banner ornament for every holiday', () => {
    const scenes = THEMES.map(theme => {
      const { container, unmount } = render(<FestivalOrnament theme={theme} year={2027} />)
      const markup = container.innerHTML
      unmount()
      return markup
    })

    expect(scenes.every(markup => markup.length > 0)).toBe(true)
    expect(new Set(scenes).size).toBe(THEMES.length)
  })
})
