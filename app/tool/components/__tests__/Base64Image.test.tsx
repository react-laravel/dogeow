import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { toast } from 'sonner'
import Base64Image from '../Base64Image'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

// next/image 在测试中渲染为普通 img
vi.mock('next/image', () => ({
  default: ({
    unoptimized: _unoptimized,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & { unoptimized?: boolean }) => (
    <img {...props} alt={props.alt} />
  ),
}))

const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

describe('Base64Image', () => {
  beforeEach(() => vi.clearAllMocks())

  it('opens the file picker when the whole drop zone is clicked', () => {
    render(<Base64Image />)
    const input = screen.getByLabelText('选择文件') as HTMLInputElement
    const click = vi.spyOn(input, 'click')
    fireEvent.click(screen.getByRole('button', { name: '选择或拖放文件' }))
    expect(click).toHaveBeenCalled()
  })

  it('highlights the drop zone while dragging', () => {
    render(<Base64Image />)
    const zone = screen.getByRole('button', { name: '选择或拖放文件' })
    fireEvent.dragOver(zone)
    expect(zone).toHaveAttribute('data-dragging', 'true')
    expect(screen.getByText('松开即可读取文件')).toBeInTheDocument()
    fireEvent.dragLeave(zone)
    expect(zone).not.toHaveAttribute('data-dragging')
  })

  it('rejects files over the size limit', () => {
    render(<Base64Image />)
    const input = screen.getByLabelText('选择文件')
    const big = new File(['x'], 'big.png', { type: 'image/png' })
    Object.defineProperty(big, 'size', { value: 11 * 1024 * 1024 })
    fireEvent.change(input, { target: { files: [big] } })
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('文件过大'))
  })

  it('reads a small file and offers both copy variants', async () => {
    render(<Base64Image />)
    const input = screen.getByLabelText('选择文件')
    fireEvent.change(input, {
      target: { files: [new File(['hi'], 'a.txt', { type: 'text/plain' })] },
    })
    await waitFor(() => expect(screen.getByText(/已加载: a.txt/)).toBeInTheDocument())
    expect(screen.getByRole('button', { name: /复制纯 Base64/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /清空/ }))
    expect(screen.queryByText(/已加载/)).not.toBeInTheDocument()
  })
})

describe('Base64Image clipboard paste', () => {
  beforeEach(() => vi.clearAllMocks())

  it('reads a file pasted from the clipboard on the file tab', async () => {
    render(<Base64Image />)
    const file = new File(['img'], 'shot.png', { type: 'image/png' })
    const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent
    Object.defineProperty(event, 'clipboardData', { value: { files: [file] } })
    document.dispatchEvent(event)
    await waitFor(() => expect(screen.getByText(/已加载: shot.png/)).toBeInTheDocument())
    expect(event.defaultPrevented).toBe(true)
  })

  it('ignores pastes into text fields', () => {
    render(<Base64Image />)
    const box = document.createElement('textarea')
    document.body.appendChild(box)
    const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent
    Object.defineProperty(event, 'clipboardData', {
      value: { files: [new File(['x'], 'x.png')] },
    })
    box.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    box.remove()
  })
})

describe('Base64Image paste tab', () => {
  const openPasteTab = () => {
    render(<Base64Image />)
    const tab = screen.getByRole('tab', { name: /Base64 → 图片/ })
    fireEvent.mouseDown(tab)
    fireEvent.click(tab)
    return screen.getByLabelText(/粘贴 Base64 字符串/)
  }

  it('previews valid base64 with a download link', () => {
    const box = openPasteTab()
    fireEvent.change(box, { target: { value: PNG } })
    expect(screen.getByAltText('Base64 解码预览')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /下载图片/ })).toHaveAttribute('download', 'image.png')

    const img = screen.getByAltText('Base64 解码预览')
    Object.defineProperty(img, 'naturalWidth', { value: 1 })
    Object.defineProperty(img, 'naturalHeight', { value: 1 })
    fireEvent.load(img)
    expect(screen.getByTestId('image-size')).toHaveTextContent('1 × 1 px')
  })

  it('shows an error for undecodable images', () => {
    const box = openPasteTab()
    fireEvent.change(box, { target: { value: 'abcd' } })
    fireEvent.error(screen.getByAltText('Base64 解码预览'))
    expect(screen.getByRole('alert')).toHaveTextContent('无法识别')
  })

  it('shows an error for non-base64 text', () => {
    const box = openPasteTab()
    fireEvent.change(box, { target: { value: 'hello world!' } })
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
