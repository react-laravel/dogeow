import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FileLayout from '../layout'

const nav = vi.hoisted(() => ({ search: 'view=list&folder=4' }))
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(nav.search),
  usePathname: () => '/file',
}))
vi.mock('@/components/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

describe('file layout bottom nav', () => {
  it('keeps the current folder when switching views and marks the active view', () => {
    render(
      <FileLayout>
        <p>内容</p>
      </FileLayout>
    )
    const links = screen.getAllByRole('link')
    expect(links.map(a => a.getAttribute('href'))).toEqual([
      '/file?view=grid&folder=4',
      '/file?view=list&folder=4',
      '/file?view=tree&folder=4',
    ])
    expect(links[1]).toHaveAttribute('aria-current', 'page')
  })
})
