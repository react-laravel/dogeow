import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import UploadPanel, { UPLOAD_PANEL_AUTO_CLOSE_MS } from '../UploadPanel'
import useUploadStore, { type UploadTask } from '../../store/useUploadStore'

vi.mock('swr', () => ({ mutate: vi.fn() }))

const task = (overrides: Partial<UploadTask>): UploadTask => ({
  id: overrides.id ?? 't1',
  file: new File(['x'], overrides.id ? `${overrides.id}.txt` : 'a.txt', { type: 'text/plain' }),
  parentId: null,
  progress: 0,
  status: 'pending',
  retryable: true,
  ...overrides,
})

afterEach(() => {
  act(() => useUploadStore.setState({ tasks: [] }))
})

describe('UploadPanel', () => {
  it('renders nothing when the queue is empty', () => {
    const { container } = render(<UploadPanel />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows per-file progress while uploading', () => {
    useUploadStore.setState({
      tasks: [task({ id: 'a', status: 'uploading', progress: 40 }), task({ id: 'b' })],
    })
    render(<UploadPanel />)

    expect(screen.getByText('正在上传 0/2')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'a.txt 上传进度' })).toHaveAttribute(
      'aria-valuenow',
      '40'
    )
    expect(screen.getByText('等待中')).toBeInTheDocument()
    // 上传中不能关闭面板
    expect(screen.queryByRole('button', { name: '关闭上传列表' })).not.toBeInTheDocument()
  })

  it('shows failure reasons and retries a failed file', () => {
    const retry = vi.fn()
    useUploadStore.setState({
      retry,
      tasks: [
        task({ id: 'ok', status: 'success', progress: 100 }),
        task({ id: 'big', status: 'error', error: '文件超过服务器允许的大小' }),
        task({ id: 'exe', status: 'error', error: '不支持的文件类型', retryable: false }),
      ],
    })
    render(<UploadPanel />)

    expect(screen.getByText('1 个成功，2 个失败')).toBeInTheDocument()
    expect(screen.getByText('文件超过服务器允许的大小')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '重试上传 exe.txt' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '重试上传 big.txt' }))
    expect(retry).toHaveBeenCalledWith('big')
    expect(screen.getByRole('button', { name: /全部重试/ })).toBeInTheDocument()
  })

  it('can be collapsed and closed once finished', () => {
    useUploadStore.setState({ tasks: [task({ id: 'ok', status: 'success', progress: 100 })] })
    render(<UploadPanel />)

    fireEvent.click(screen.getByRole('button', { name: '收起上传列表' }))
    expect(screen.queryByText('ok.txt')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '关闭上传列表' }))
    expect(useUploadStore.getState().tasks).toHaveLength(0)
  })
})

describe('UploadPanel auto close', () => {
  it('closes itself after everything succeeded but stays open on failure', () => {
    vi.useFakeTimers()
    try {
      useUploadStore.setState({ tasks: [task({ id: 'ok', status: 'success', progress: 100 })] })
      const { unmount } = render(<UploadPanel />)
      act(() => vi.advanceTimersByTime(UPLOAD_PANEL_AUTO_CLOSE_MS))
      expect(useUploadStore.getState().tasks).toHaveLength(0)
      unmount()

      useUploadStore.setState({
        tasks: [task({ id: 'bad', status: 'error', error: '网络连接失败' })],
      })
      render(<UploadPanel />)
      act(() => vi.advanceTimersByTime(UPLOAD_PANEL_AUTO_CLOSE_MS * 2))
      expect(useUploadStore.getState().tasks).toHaveLength(1)
    } finally {
      vi.useRealTimers()
    }
  })
})
