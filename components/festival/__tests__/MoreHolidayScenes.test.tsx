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

  it('draws a shaded, glowing jack-o’-lantern for Halloween', () => {
    const { container } = render(<FestivalOrnament theme="halloween" year={2027} />)

    expect(container.querySelector('#pumpkin-lobe')).toBeInTheDocument()
    expect(container.querySelectorAll('ellipse[fill="url(#pumpkin-lobe)"]')).toHaveLength(3)
    expect(container.querySelector('[fill="url(#pumpkin-glow)"]')).toBeInTheDocument()
    expect(container.querySelector('[fill="url(#pumpkin-stem)"]')).toBeInTheDocument()
  })
})
