import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { NavFavicon, getFaviconCandidates } from '../NavFavicon'

describe('NavFavicon', () => {
  it('renders external favicon without throwing for unconfigured hosts', () => {
    const { container } = render(
      <NavFavicon src="https://www.google.com/favicon.ico" name="Google" />
    )
    const img = container.querySelector('img')
    expect(img).not.toBeNull()
    expect(img?.getAttribute('src')).toBe('https://www.google.com/favicon.ico')
  })

  it('falls back to the first letter when icon is missing', () => {
    render(<NavFavicon src={null} name="github" />)
    expect(screen.getByTestId('nav-favicon-fallback')).toHaveTextContent('g')
  })

  it('falls back to the first letter when the image fails to load', () => {
    const { container } = render(<NavFavicon src="https://example.invalid/x.png" name="坏图标" />)
    fireEvent.error(container.querySelector('img')!)
    expect(screen.getByTestId('nav-favicon-fallback')).toHaveTextContent('坏')
  })

  it('tries the site favicon.ico before falling back to the letter', () => {
    const { container } = render(
      <NavFavicon
        src="https://cdn.example.com/broken.png"
        url="https://site.com/page"
        name="Site"
      />
    )
    fireEvent.error(container.querySelector('img')!)
    const next = container.querySelector('img')
    expect(next?.getAttribute('src')).toBe('https://site.com/favicon.ico')
    fireEvent.error(next!)
    expect(screen.getByTestId('nav-favicon-fallback')).toHaveTextContent('S')
  })

  it('builds candidates without duplicates and ignores invalid urls', () => {
    expect(getFaviconCandidates(null, 'https://a.com/x')).toEqual(['https://a.com/favicon.ico'])
    expect(getFaviconCandidates('https://a.com/favicon.ico', 'https://a.com')).toEqual([
      'https://a.com/favicon.ico',
    ])
    expect(getFaviconCandidates(null, 'not a url')).toEqual([])
    expect(getFaviconCandidates(null, 'javascript:alert(1)')).toEqual([])
  })

  it('adds a light backdrop only after the icon has loaded', async () => {
    const { container } = render(<NavFavicon src="https://a.com/icon.png" name="A" />)
    const img = container.querySelector('img')!
    expect(img.className).not.toContain('bg-white')
    fireEvent.load(img)
    await waitFor(() => expect(container.querySelector('img')!.className).toContain('bg-white'))
  })
})
