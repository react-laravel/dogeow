import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import LocationsSpeedDial from '../LocationsSpeedDial'

const labels: Record<string, string> = {
  'location.add_area': '添加区域',
  'location.add_room': '添加房间',
  'location.add_spot': '添加位置',
  'location.name': '名称',
  'location.add': '添加',
  'common.cancel': '取消',
}

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => labels[key] ?? key }),
}))

// 用原生 select 代替 Radix Select，便于读取当前值和选项文本
vi.mock('@/components/ui/select', () => ({
  Select: ({ children, value, onValueChange }: any) => (
    <select
      data-testid="parent-select"
      value={value}
      onChange={event => onValueChange?.(event.target.value)}
    >
      <option value="" />
      {children}
    </select>
  ),
  SelectContent: ({ children }: any) => <>{children}</>,
  SelectItem: ({ children, value }: any) => <option value={value}>{children}</option>,
  SelectTrigger: () => null,
  SelectValue: () => null,
}))

const areas = [{ id: 1, name: '家' }] as any
const rooms = [
  { id: 10, name: '卧室', area_id: 1 },
  { id: 11, name: '卧室', area_id: 2 },
] as any

const renderDial = (props: Partial<Parameters<typeof LocationsSpeedDial>[0]> = {}) =>
  render(
    <LocationsSpeedDial
      areas={areas}
      rooms={rooms}
      loading={false}
      onAddArea={vi.fn()}
      onAddRoom={vi.fn().mockResolvedValue(true)}
      onAddSpot={vi.fn()}
      {...props}
    />
  )

describe('LocationsSpeedDial', () => {
  it('主按钮有无障碍名称并反映展开状态，打开时不换成其它图标', () => {
    renderDial()
    const main = screen.getByRole('button', { name: '打开添加菜单' })
    expect(main).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(main)
    expect(screen.getByRole('button', { name: '关闭添加菜单' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    expect(screen.getByRole('button', { name: '添加区域' })).toBeInTheDocument()
  })

  it('只有一个区域时添加房间自动选中该区域，可直接提交', async () => {
    const onAddRoom = vi.fn().mockResolvedValue(true)
    renderDial({ onAddRoom })

    fireEvent.click(screen.getByRole('button', { name: '打开添加菜单' }))
    fireEvent.click(screen.getByRole('button', { name: '添加房间' }))
    expect(screen.getByTestId('parent-select')).toHaveValue('1')

    fireEvent.change(screen.getByLabelText('名称'), { target: { value: '书房' } })
    fireEvent.click(screen.getByRole('button', { name: '添加' }))
    await waitFor(() => expect(onAddRoom).toHaveBeenCalledWith('书房', 1))
  })

  it('添加具体位置时房间选项带上区域名，多个房间时不自动选中', () => {
    renderDial()
    fireEvent.click(screen.getByRole('button', { name: '打开添加菜单' }))
    fireEvent.click(screen.getByRole('button', { name: '添加位置' }))

    expect(screen.getByRole('option', { name: '家 › 卧室' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: '卧室' })).toBeInTheDocument()
    expect(screen.getByTestId('parent-select')).toHaveValue('')
  })
})
