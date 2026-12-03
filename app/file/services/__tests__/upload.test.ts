import { describe, expect, it } from 'vitest'
import { describeUploadError, getUploadValidationError } from '../upload'

describe('getUploadValidationError', () => {
  it('accepts allowed types within the size limit', () => {
    expect(getUploadValidationError(new File(['x'], 'a.txt', { type: 'text/plain' }))).toBeNull()
  })

  it('rejects unsupported types with a reason', () => {
    const file = new File(['x'], 'a.exe', { type: 'application/x-msdownload' })
    expect(getUploadValidationError(file)).toBe('不支持的文件类型')
  })
})

describe('describeUploadError', () => {
  it('maps common statuses to readable reasons', () => {
    expect(describeUploadError(0)).toBe('网络连接失败')
    expect(describeUploadError(413, '<html>')).toBe('文件超过服务器允许的大小')
    expect(describeUploadError(429)).toBe('上传太频繁，请稍后重试')
    expect(describeUploadError(503)).toBe('服务器出错，请稍后重试')
  })

  it('prefers the server message for validation errors', () => {
    expect(describeUploadError(422, JSON.stringify({ message: '文件无效' }))).toBe('文件无效')
    expect(describeUploadError(422, 'not json')).toBe('上传失败（422）')
  })
})
