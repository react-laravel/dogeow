import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SOLAR_TERM_SKIN_ORDER } from '@/lib/festival/festivals'
import { SolarTermOrnament } from '../SolarTermOrnament'

describe('SolarTermOrnament', () => {
  it('draws a different scene for each of the 24 solar terms', () => {
    const scenes = SOLAR_TERM_SKIN_ORDER.map(id => {
      const { container, unmount } = render(<SolarTermOrnament skinId={id} />)
      const markup = container.innerHTML
      unmount()
      return markup
    })

    expect(scenes.every(markup => markup.includes('<svg'))).toBe(true)
    expect(new Set(scenes).size).toBe(24)
  })

  it('shows tangyuan on the winter solstice', () => {
    const { container } = render(<SolarTermOrnament skinId="term-dongzhi" />)
    // 碗里六颗汤圆
    expect(container.querySelectorAll('circle[r="13"]')).toHaveLength(6)
  })

  it('renders nothing for an unknown id', () => {
    const { container } = render(<SolarTermOrnament skinId="christmas" />)
    expect(container).toBeEmptyDOMElement()
  })
})
