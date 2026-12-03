import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageTitle } from '../PageTitle'

describe('PageTitle', () => {
  it('renders one shared title size, marked for festival decoration', () => {
    render(<PageTitle className="truncate">物品</PageTitle>)
    const heading = screen.getByRole('heading', { level: 1, name: '物品' })
    expect(heading).toHaveAttribute('data-slot', 'page-title')
    expect(heading).toHaveClass('text-2xl', 'sm:text-3xl', 'font-semibold', 'truncate')
  })
})
