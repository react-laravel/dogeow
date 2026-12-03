import { act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import useUploadStore, { UPLOAD_CONCURRENCY } from '../useUploadStore'
import { UploadError } from '../../services/upload'

vi.mock('swr', () => ({ mutate: vi.fn() }))

const textFile = (name: string) => new File(['hello'], name, { type: 'text/plain' })

type Deferred = { resolve: () => void; reject: (e: Error) => void }

describe('useUploadStore', () => {
  let calls: { name: string; deferred: Deferred; onProgress?: (p: number) => void }[]

  beforeEach(() => {
    calls = []
    useUploadStore.setState({
      tasks: [],
      uploader: ({ file, onProgress }) =>
        new Promise((resolve, reject) => {
          calls.push({
            name: file.name,
            onProgress,
            deferred: { resolve: () => resolve(null), reject },
          })
        }),
    })
  })

  afterEach(() => {
    useUploadStore.setState({ tasks: [] })
  })

  const statusOf = (name: string) => useUploadStore.getState().tasks.find(t => t.file.name === name)

  it('marks invalid files as failed without blocking valid ones', () => {
    act(() => {
      useUploadStore
        .getState()
        .enqueue(
          [textFile('ok.txt'), new File(['x'], 'bad.exe', { type: 'application/x-msdownload' })],
          null
        )
    })

    expect(statusOf('bad.exe')).toMatchObject({
      status: 'error',
      error: '不支持的文件类型',
      retryable: false,
    })
    expect(statusOf('ok.txt')?.status).toBe('uploading')
    expect(calls.map(c => c.name)).toEqual(['ok.txt'])
  })

  it('limits concurrent uploads and starts the next one when a slot frees up', async () => {
    const files = Array.from({ length: UPLOAD_CONCURRENCY + 2 }, (_, i) => textFile(`f${i}.txt`))
    act(() => useUploadStore.getState().enqueue(files, 5))

    expect(calls).toHaveLength(UPLOAD_CONCURRENCY)
    expect(useUploadStore.getState().tasks.filter(t => t.status === 'pending')).toHaveLength(2)

    await act(async () => {
      calls[0].onProgress?.(42)
    })
    expect(statusOf('f0.txt')?.progress).toBe(42)

    await act(async () => {
      calls[0].deferred.resolve()
    })
    expect(statusOf('f0.txt')).toMatchObject({ status: 'success', progress: 100 })
    expect(calls).toHaveLength(UPLOAD_CONCURRENCY + 1)
  })

  it('shows the failure reason and retries failed uploads', async () => {
    act(() => useUploadStore.getState().enqueue([textFile('big.zip.txt')], null))

    await act(async () => {
      calls[0].deferred.reject(new UploadError('文件超过服务器允许的大小', 413))
    })
    expect(statusOf('big.zip.txt')).toMatchObject({
      status: 'error',
      error: '文件超过服务器允许的大小',
      retryable: true,
    })

    act(() => useUploadStore.getState().retryFailed())
    expect(statusOf('big.zip.txt')?.status).toBe('uploading')
    expect(calls).toHaveLength(2)

    await act(async () => {
      calls[1].deferred.resolve()
    })
    expect(statusOf('big.zip.txt')?.status).toBe('success')
  })

  it('clears finished tasks but keeps active ones', async () => {
    act(() => useUploadStore.getState().enqueue([textFile('a.txt'), textFile('b.txt')], null))
    await act(async () => {
      calls[0].deferred.resolve()
    })
    act(() => useUploadStore.getState().clearFinished())
    expect(useUploadStore.getState().tasks.map(t => t.file.name)).toEqual(['b.txt'])
  })
})
