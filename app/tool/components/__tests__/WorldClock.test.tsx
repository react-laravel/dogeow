import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import WorldClock, { STORAGE_KEY, formatOffset, getOffsetMinutes } from '../WorldClock'

describe('WorldClock', () => {
  beforeEach(() => localStorage.clear())

  it('shows default cities with offset relative to local time', () => {
    render(<WorldClock />)
    expect(screen.getByText('北京')).toBeInTheDocument()
    expect(screen.getAllByText(/与本地相同|快|慢/).length).toBeGreaterThan(0)
  })

  it('keeps an empty list after removing every city and shows an empty state', () => {
    render(<WorldClock />)
    for (const name of ['北京', '纽约', '伦敦']) {
      fireEvent.click(screen.getByRole('button', { name: `移除 ${name}` }))
    }
    expect(screen.getByText(/还没有添加城市/)).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]')
  })

  it('adds the first match on Enter and closes on Escape', () => {
    localStorage.setItem(STORAGE_KEY, '[]')
    render(<WorldClock />)
    fireEvent.click(screen.getByRole('button', { name: /添加城市/ }))
    const search = screen.getByLabelText('搜索城市')
    fireEvent.change(search, { target: { value: 'tokyo' } })
    fireEvent.keyDown(search, { key: 'Enter' })
    expect(screen.getByText('东京')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /添加城市/ }))
    fireEvent.keyDown(screen.getByLabelText('搜索城市'), { key: 'Escape' })
    expect(screen.queryByLabelText('搜索城市')).not.toBeInTheDocument()
  })
})

describe('offset helpers', () => {
  it('formats offsets', () => {
    expect(formatOffset(0)).toBe('与本地相同')
    expect(formatOffset(780)).toBe('快 13 小时')
    expect(formatOffset(-330)).toBe('慢 5 小时 30 分')
  })

  it('computes offset between fixed zones', () => {
    const date = new Date('2026-01-15T00:00:00Z')
    expect(getOffsetMinutes(date, 'Asia/Tokyo', 'Asia/Shanghai')).toBe(60)
    expect(getOffsetMinutes(date, 'Asia/Kolkata', 'Asia/Shanghai')).toBe(-150)
  })
})
