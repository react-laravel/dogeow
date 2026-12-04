import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { TimestampToDateTab } from '../TimestampToDateTab'
import { DateToTimestampTab } from '../DateToTimestampTab'
import { ERROR_MESSAGES } from '../../constants'
import { isErrorOutput } from '../../utils/conversionUtils'

const baseProps = {
  timestamp: '',
  dateTime: '',
  dateFormat: 'yyyy-MM-dd HH:mm:ss',
  copyStates: { timestamp: false, dateTime: false, milliseconds: false },
  onTimestampChange: vi.fn(),
  onDateFormatChange: vi.fn(),
  onUseCurrent: vi.fn(),
  onCopy: vi.fn(),
}

describe('TimestampToDateTab', () => {
  it('shows errors as an alert instead of a copyable result', () => {
    render(
      <TimestampToDateTab
        {...baseProps}
        timestamp="abc"
        dateTime={ERROR_MESSAGES.INVALID_TIMESTAMP}
      />
    )
    expect(screen.getByRole('alert')).toHaveTextContent(ERROR_MESSAGES.INVALID_TIMESTAMP)
    expect(screen.getByLabelText('转换结果')).toHaveValue('')
    expect(screen.getByLabelText('转换结果')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: '复制转换结果' })).toBeDisabled()
  })

  it('treats out-of-range warnings as errors', () => {
    const msg = ERROR_MESSAGES.OUT_OF_RANGE(2200)
    expect(isErrorOutput(msg)).toBe(true)
    expect(isErrorOutput('2026-01-01 00:00:00')).toBe(false)
    expect(isErrorOutput('')).toBe(false)
  })

  it('copies valid results', () => {
    const onCopy = vi.fn()
    render(<TimestampToDateTab {...baseProps} dateTime="2026-01-01 00:00:00" onCopy={onCopy} />)
    fireEvent.click(screen.getByRole('button', { name: '复制转换结果' }))
    expect(onCopy).toHaveBeenCalledWith('2026-01-01 00:00:00', 'dateTime')
  })

  it('applies a format preset', () => {
    const onDateFormatChange = vi.fn()
    render(<TimestampToDateTab {...baseProps} onDateFormatChange={onDateFormatChange} />)
    expect(screen.getByRole('button', { name: '标准' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: '中文' }))
    expect(onDateFormatChange).toHaveBeenCalledWith('yyyy年M月d日 HH:mm')
  })

  it('uses a numeric keyboard for timestamp input', () => {
    render(<TimestampToDateTab {...baseProps} />)
    expect(screen.getByLabelText('时间戳')).toHaveAttribute('inputmode', 'numeric')
  })
})

describe('DateToTimestampTab', () => {
  it('shows format error as alert', () => {
    render(
      <DateToTimestampTab
        inputDateTime="xx"
        outputTimestamp={ERROR_MESSAGES.INVALID_DATE_FORMAT}
        copyStates={{ timestamp: false, dateTime: false, milliseconds: false }}
        onInputDateTimeChange={vi.fn()}
        onUseCurrent={vi.fn()}
        onCopy={vi.fn()}
      />
    )
    expect(screen.getByRole('alert')).toHaveTextContent(ERROR_MESSAGES.INVALID_DATE_FORMAT)
  })
})
