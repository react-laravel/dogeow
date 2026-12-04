'use client'

import React, { useEffect, useRef } from 'react'
import {
  Palette,
  Image as ImageIcon,
  Languages,
  Sun,
  LayoutGrid,
  Maximize2,
  Play,
  PartyPopper,
} from 'lucide-react'

export type SettingsSection =
  | 'color'
  | 'background'
  | 'theme'
  | 'festival'
  | 'language'
  | 'playback'
  | 'apps'
  | 'fullscreen'

interface SettingsDialogSidebarProps {
  activeSection: SettingsSection
  isMdScreen: boolean
  onSelect: (section: SettingsSection) => void
}

const SETTINGS_SECTION_LABELS: Record<SettingsSection, string> = {
  color: '颜色',
  background: '背景',
  theme: '主题',
  festival: '节日',
  language: '语言',
  playback: '播放',
  apps: '应用展示',
  fullscreen: '全屏',
}

/** 每个分类的一句话说明，显示在内容区标题下方 */
const SETTINGS_SECTION_DESCRIPTIONS: Record<SettingsSection, string> = {
  color: '浅色、深色，或按系统和时段自动切换',
  background: '首页背景图，可上传自己的图片',
  theme: '按钮、链接等强调色',
  festival: '节日和节气当天的全站装扮',
  language: '界面显示的语言',
  playback: '音乐播放与锁屏后台的兼容方式',
  apps: '首页应用入口的排列与封面',
  fullscreen: '让页面占满整个屏幕',
}

export function getSettingsSectionTitle(section: SettingsSection) {
  return SETTINGS_SECTION_LABELS[section] ?? '设置'
}

export function getSettingsSectionDescription(section: SettingsSection) {
  return SETTINGS_SECTION_DESCRIPTIONS[section] ?? ''
}

export const settingsTabId = (section: SettingsSection) => `settings-tab-${section}`
export const settingsPanelId = (section: SettingsSection) => `settings-panel-${section}`

export function SettingsDialogSidebar({
  activeSection,
  isMdScreen,
  onSelect,
}: SettingsDialogSidebarProps) {
  const tabRefs = useRef(new Map<SettingsSection, HTMLButtonElement>())

  const settingsItems: { id: SettingsSection; icon: React.ReactNode; label: string }[] = [
    { id: 'color', icon: <Sun className="h-4 w-4" />, label: '颜色' },
    { id: 'language', icon: <Languages className="h-4 w-4" />, label: '语言' },
    { id: 'theme', icon: <Palette className="h-4 w-4" />, label: '主题' },
    { id: 'festival', icon: <PartyPopper className="h-4 w-4" />, label: '节日' },
    { id: 'background', icon: <ImageIcon className="h-4 w-4" />, label: '背景' },
    { id: 'playback', icon: <Play className="h-4 w-4" />, label: '播放' },
    { id: 'apps', icon: <LayoutGrid className="h-4 w-4" />, label: '应用展示' },
    ...(isMdScreen
      ? [{ id: 'fullscreen' as const, icon: <Maximize2 className="h-4 w-4" />, label: '全屏' }]
      : []),
  ]

  // 手机上标签横向滚动：当前标签始终滚到可见区域，避免选中项藏在右侧
  useEffect(() => {
    tabRefs.current.get(activeSection)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [activeSection])

  const focusAndSelect = (section: SettingsSection) => {
    onSelect(section)
    tabRefs.current.get(section)?.focus()
  }

  // 标签页键盘操作：方向键切换，Home/End 跳到首尾
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const ids = settingsItems.map(item => item.id)
    const index = ids.indexOf(activeSection)
    const last = ids.length - 1
    let next: number | null = null
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = index >= last ? 0 : index + 1
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = index <= 0 ? last : index - 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = last
        break
    }
    if (next === null) return
    event.preventDefault()
    focusAndSelect(ids[next])
  }

  return (
    <div className="bg-muted/20 relative w-full shrink-0 border-b sm:h-full sm:w-32 sm:border-r sm:border-b-0">
      <div className="scrollbar-none h-full touch-pan-x overflow-x-auto overscroll-x-contain sm:touch-auto sm:overflow-x-hidden sm:overflow-y-auto">
        <div
          role="tablist"
          aria-label="设置分类"
          aria-orientation={isMdScreen ? 'vertical' : 'horizontal'}
          onKeyDown={handleKeyDown}
          className="flex min-w-max gap-1 p-2 pr-6 sm:min-w-0 sm:flex-col sm:gap-1.5 sm:pr-2"
        >
          {settingsItems.map(item => {
            const isSelected = activeSection === item.id
            return (
              <button
                key={item.id}
                ref={el => {
                  if (el) tabRefs.current.set(item.id, el)
                  else tabRefs.current.delete(item.id)
                }}
                id={settingsTabId(item.id)}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={settingsPanelId(item.id)}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onSelect(item.id)}
                className={`focus-visible:ring-ring flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors outline-none focus-visible:ring-2 sm:w-full sm:gap-3 sm:py-2.5 ${
                  isSelected ? 'bg-primary/10 text-primary' : 'hover:bg-muted/70'
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span className="text-sm leading-none font-medium">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>
      {/* 手机上提示右侧还有更多标签 */}
      <div
        aria-hidden="true"
        className="from-background pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l to-transparent sm:hidden"
      />
    </div>
  )
}
