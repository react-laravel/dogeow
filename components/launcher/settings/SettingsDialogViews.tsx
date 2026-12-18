'use client'

import { CloudMoon, ImageIcon, LayoutGrid, Monitor, Moon, Sun } from 'lucide-react'
import { BottomHourPicker } from '@/components/ui/bottom-hour-picker'
import { OptionCard } from '@/components/ui/option-card'
import { Switch } from '@/components/ui/switch'
import { type AudioPlaybackMode } from '@/stores/musicStore'
import { PROJECT_COVER_MODE_OPTIONS, type ProjectCoverMode } from '@/stores/projectCoverStore'
import type { SiteLayout } from '@/stores/layoutStore'
import type { ThemeMode, RestPeriod } from '@/stores/themeStore'
import { HomeTilesPreview } from './HomeTilesPreview'

const THEME_MODE_OPTIONS = [
  { mode: 'light' as const, label: '浅色', description: '', icon: <Sun /> },
  { mode: 'dark' as const, label: '深色', description: '', icon: <Moon /> },
  {
    mode: 'system' as const,
    label: '跟随系统',
    description: '随设备的浅色/深色设置自动切换',
    icon: <Monitor />,
  },
  {
    mode: 'rest' as const,
    label: '休息时段',
    description: '设定的时段内用深色，其余时间用浅色',
    icon: <CloudMoon />,
  },
]

const SITE_LAYOUT_OPTIONS = [
  { value: 'icon' as const, label: '图标' },
  { value: 'grid' as const, label: '网格' },
  { value: 'magazine' as const, label: '杂志' },
] as { value: SiteLayout; label: string }[]

const AUDIO_PLAYBACK_MODE_OPTIONS: Array<{
  value: AudioPlaybackMode
  label: string
  description: string
}> = [
  {
    value: 'auto',
    label: '自动',
    description: 'iPhone 和 iPad 优先使用原生播放，其他设备启用可视化。',
  },
  {
    value: 'visualizer',
    label: '可视化优先',
    description: '开启频谱效果。锁屏播放表现取决于系统和浏览器版本。',
  },
  {
    value: 'native',
    label: '兼容优先',
    description: '关闭可视化，优先保证锁屏和切后台后的继续播放。',
  },
]

interface ColorModeViewProps {
  themeMode: ThemeMode
  resolvedTheme?: string
  onThemeModeChange: (mode: ThemeMode) => void
  restPeriod: RestPeriod
  onRestPeriodChange: (startHour: number, endHour: number) => void
  customCursorEnabled: boolean
  onCustomCursorChange: (enabled: boolean) => void
  themeTransitionEnabled: boolean
  onThemeTransitionChange: (enabled: boolean) => void
}

export function ColorModeView({
  themeMode,
  onThemeModeChange,
  restPeriod,
  onRestPeriodChange,
  customCursorEnabled,
  onCustomCursorChange,
  themeTransitionEnabled,
  onThemeTransitionChange,
}: ColorModeViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {THEME_MODE_OPTIONS.map(({ mode, label, description, icon }) => (
          <OptionCard
            key={mode}
            selected={themeMode === mode}
            onSelect={() => onThemeModeChange(mode)}
            icon={icon}
            label={label}
            description={description || undefined}
          />
        ))}
      </div>
      {themeMode === 'rest' && (
        <div className="border-t pt-4">
          <p className="mb-3 text-sm font-medium">休息时段设置</p>
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
            <label htmlFor="dialog-rest-start" className="text-sm">
              开始
            </label>
            <BottomHourPicker
              id="dialog-rest-start"
              value={restPeriod.startHour}
              onChange={h => onRestPeriodChange(h, restPeriod.endHour)}
              label="开始"
              title="开始时间"
              className="h-10 min-w-[4.5rem] px-3"
            />
            <label htmlFor="dialog-rest-end" className="text-sm">
              结束
            </label>
            <BottomHourPicker
              id="dialog-rest-end"
              value={restPeriod.endHour}
              onChange={h => onRestPeriodChange(restPeriod.startHour, h)}
              label="结束"
              title="结束时间"
              className="h-10 min-w-[4.5rem] px-3"
            />
          </div>
        </div>
      )}
      <div className="hidden border-t pt-4 md:block">
        <div className="flex min-h-11 w-full items-center justify-between gap-2">
          <span className="flex flex-col">
            <span className="text-sm font-medium">自定义光标</span>
            <span className="text-muted-foreground text-xs">用站点自带的鼠标指针样式</span>
          </span>
          <Switch
            id="custom-cursor"
            checked={customCursorEnabled}
            onCheckedChange={onCustomCursorChange}
            aria-label="切换自定义光标"
          />
        </div>
      </div>
      <div className="border-t pt-4">
        <div className="flex min-h-11 w-full items-center justify-between gap-2">
          <span className="flex flex-col">
            <span className="text-sm font-medium">主题切换渐变</span>
            <span className="text-muted-foreground text-xs">浅色与深色切换时淡入淡出约 1 秒</span>
          </span>
          <Switch
            id="theme-transition"
            checked={themeTransitionEnabled}
            onCheckedChange={onThemeTransitionChange}
            aria-label="切换主题渐变"
          />
        </div>
      </div>
    </div>
  )
}

interface FullscreenViewProps {
  fullscreenOn: boolean
  onToggle: () => void
}

export function FullscreenView({ fullscreenOn, onToggle }: FullscreenViewProps) {
  return (
    <div className="hidden flex-col gap-2 md:flex">
      <div className="flex min-h-11 w-full items-center justify-between gap-2">
        <span className="text-sm font-medium">全屏显示</span>
        <Switch checked={fullscreenOn} onCheckedChange={onToggle} aria-label="切换全屏" />
      </div>
      <p className="text-muted-foreground text-xs">开启后页面将全屏显示；也可按 ESC 退出全屏。</p>
    </div>
  )
}

interface PlaybackViewProps {
  audioPlaybackMode: AudioPlaybackMode
  setAudioPlaybackMode: (mode: AudioPlaybackMode) => void
}

export function PlaybackView({ audioPlaybackMode, setAudioPlaybackMode }: PlaybackViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex w-full flex-col gap-2">
        {AUDIO_PLAYBACK_MODE_OPTIONS.map(option => (
          <OptionCard
            key={option.value}
            selected={audioPlaybackMode === option.value}
            onSelect={() => setAudioPlaybackMode(option.value)}
            label={option.label}
            description={option.description}
          />
        ))}
      </div>

      <p className="text-muted-foreground text-xs leading-5">
        若开启可视化后锁屏播放不稳定，可切换到兼容优先。不同系统版本的表现可能不同。
      </p>
    </div>
  )
}

interface AppsListViewProps {
  siteLayout: SiteLayout
  setSiteLayout: (layout: SiteLayout) => void
  projectCoverMode: ProjectCoverMode
  setProjectCoverMode: (mode: ProjectCoverMode) => void
}

export function AppsListView({
  siteLayout,
  setSiteLayout,
  projectCoverMode,
  setProjectCoverMode,
}: AppsListViewProps) {
  return (
    <div className="flex flex-col space-y-4">
      <HomeTilesPreview siteLayout={siteLayout} projectCoverMode={projectCoverMode} />

      <section
        className="border-border/70 bg-card/50 space-y-3 rounded-xl border p-3"
        aria-labelledby="apps-layout-title"
      >
        <div className="flex items-start gap-3">
          <span
            className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg"
            aria-hidden="true"
          >
            <LayoutGrid className="size-4" />
          </span>
          <div className="min-w-0">
            <h3 id="apps-layout-title" className="text-sm font-semibold">
              首页布局
            </h3>
            <p className="text-muted-foreground mt-0.5 text-xs leading-5">
              控制首页应用入口的排列方式
            </p>
          </div>
        </div>

        <div
          className="bg-muted/55 grid grid-cols-3 gap-1 rounded-lg p-1"
          role="group"
          aria-labelledby="apps-layout-title"
        >
          {SITE_LAYOUT_OPTIONS.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => setSiteLayout(option.value)}
              aria-pressed={siteLayout === option.value}
              className={`min-h-9 rounded-md px-2 py-1.5 text-sm font-medium transition-colors ${
                siteLayout === option.value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-background/75 hover:text-foreground'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section
        className="border-border/70 bg-card/50 space-y-3 rounded-xl border p-3"
        aria-labelledby="project-cover-title"
      >
        <div className="flex items-start gap-3">
          <span
            className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg"
            aria-hidden="true"
          >
            <ImageIcon className="size-4" />
          </span>
          <div className="min-w-0">
            <h3 id="project-cover-title" className="text-sm font-semibold">
              封面样式
            </h3>
            <p className="text-muted-foreground mt-0.5 text-xs leading-5">
              控制应用卡片使用图片、纯色或无封面
            </p>
          </div>
        </div>

        <div
          className="bg-muted/55 grid grid-cols-3 gap-1 rounded-lg p-1"
          role="group"
          aria-labelledby="project-cover-title"
        >
          {PROJECT_COVER_MODE_OPTIONS.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => setProjectCoverMode(option.value)}
              aria-pressed={projectCoverMode === option.value}
              className={`min-h-9 rounded-md px-2 py-1.5 text-sm font-medium transition-colors ${
                projectCoverMode === option.value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-background/75 hover:text-foreground'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
