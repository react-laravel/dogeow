'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Switch } from '@/components/ui/switch'
import { useFestivalSkin } from '@/hooks/useFestivalSkin'
import {
  FESTIVAL_SKINS,
  FESTIVAL_SKIN_ORDER,
  SOLAR_TERM_SKIN_ORDER,
  solarTermSkinId,
  type FestivalSkin,
} from '@/lib/festival/festivals'
import { getSolarTermDates } from '@/lib/festival/solarTerms'
import { cn } from '@/lib/helpers'
import { useFestivalSkinStore, type FestivalSkinMode } from '@/stores/festivalSkinStore'

const MODE_OPTIONS: Array<{ value: FestivalSkinMode; label: string }> = [
  { value: 'auto', label: '跟随节日' },
  { value: 'manual', label: '手动选择' },
]

function SettingSwitch({
  id,
  title,
  hint,
  label,
  checked,
  onCheckedChange,
}: {
  id: string
  title: string
  hint: string
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <div className="border-t pt-4">
      <div className="flex min-h-11 w-full items-center justify-between gap-2">
        <span className="flex flex-col">
          <span className="text-sm font-medium">{title}</span>
          <span className="text-muted-foreground text-xs">{hint}</span>
        </span>
        <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
      </div>
    </div>
  )
}

function SkinSwatch({ skin, className }: { skin: FestivalSkin; className: string }) {
  return (
    <span
      aria-hidden
      className={cn('relative shrink-0 rounded-lg ring-1 ring-black/10 ring-inset', className)}
      style={{ background: skin.swatch.background }}
    >
      <span
        className="absolute top-1 left-1 size-1.5 rounded-full"
        style={{ background: skin.swatch.dot }}
      />
      <span
        className="absolute right-1 bottom-1 size-2.5 rounded-full"
        style={{ background: skin.swatch.accent }}
      />
    </span>
  )
}

/** 今年 24 个节气的日期；今天的节气高亮，下一个节气加框提示 */
function SolarTermSchedule({ today, todayKey }: { today: Date; todayKey: string }) {
  const year = today.getFullYear()
  const dates = useMemo(() => getSolarTermDates(year), [year])
  const startOfToday = new Date(year, today.getMonth(), today.getDate()).getTime()
  const nextKey = dates.find(({ date }) => date.getTime() > startOfToday)?.term.key

  return (
    <ul aria-label={`${year} 年二十四节气`} className="grid grid-cols-3 gap-1.5 text-xs">
      {dates.map(({ term, date }) => {
        const id = solarTermSkinId(term)
        const isNext = term.key === nextKey
        return (
          <li
            key={term.key}
            aria-current={todayKey === id ? 'date' : undefined}
            title={isNext ? '下一个节气' : undefined}
            className={cn(
              'flex items-center justify-between gap-1 rounded-md px-2 py-1.5',
              todayKey === id ? 'bg-primary/15 font-medium' : 'bg-muted/50',
              isNext && 'ring-primary/50 ring-1'
            )}
          >
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ background: FESTIVAL_SKINS[id].swatch.accent }}
              />
              {term.name}
              {isNext && <span className="sr-only">（下一个节气）</span>}
            </span>
            <span className="text-muted-foreground">
              {date.getMonth() + 1}/{date.getDate()}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** 设置 › 节日：节日与节气皮肤的切换方式、手动选择与动效开关 */
export function FestivalSkinView() {
  const mode = useFestivalSkinStore(state => state.mode)
  const manualSkin = useFestivalSkinStore(state => state.manualSkin)
  const effectsEnabled = useFestivalSkinStore(state => state.effectsEnabled)
  const greetingEnabled = useFestivalSkinStore(state => state.greetingEnabled)
  const solarTermsEnabled = useFestivalSkinStore(state => state.solarTermsEnabled)
  const setMode = useFestivalSkinStore(state => state.setMode)
  const setManualSkin = useFestivalSkinStore(state => state.setManualSkin)
  const setEffectsEnabled = useFestivalSkinStore(state => state.setEffectsEnabled)
  const setGreetingEnabled = useFestivalSkinStore(state => state.setGreetingEnabled)
  const setSolarTermsEnabled = useFestivalSkinStore(state => state.setSolarTermsEnabled)
  const { skin: activeSkin, today } = useFestivalSkin()
  const manualListRef = useRef<HTMLDivElement>(null)
  const manualSkinInfo = FESTIVAL_SKINS[manualSkin] ?? FESTIVAL_SKINS.default

  // 手动模式列表很长（节日 + 24 节气）：进入时把已选皮肤滚到可见处
  useEffect(() => {
    if (mode !== 'manual') return
    manualListRef.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.scrollIntoView?.({ block: 'nearest' })
  }, [mode])

  return (
    <div className="flex flex-col space-y-4">
      <p className="text-muted-foreground text-xs leading-5">
        节日和节气当天全站自动换上对应的装扮，也可以手动挑一套。不会改动你保存的主题色。
      </p>

      <div
        role="group"
        aria-label="切换方式"
        className="bg-muted grid grid-cols-2 gap-1 rounded-lg p-1"
      >
        {MODE_OPTIONS.map(option => (
          <button
            key={option.value}
            type="button"
            aria-pressed={mode === option.value}
            onClick={() => setMode(option.value)}
            className={cn(
              'min-h-9 rounded-md px-3 text-sm font-medium transition-colors',
              mode === option.value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === 'auto' ? (
        <div className="space-y-3">
          {today && (
            <p className="bg-muted/50 rounded-lg px-3 py-2.5 text-sm" role="status">
              {activeSkin.id === 'default'
                ? '今天没有节日或节气，使用平时的主题。'
                : `今天使用「${activeSkin.name}」皮肤。`}
            </p>
          )}
          <ul className="divide-border divide-y text-sm">
            {FESTIVAL_SKIN_ORDER.filter(id => id !== 'default').map(id => {
              const skin = FESTIVAL_SKINS[id]
              return (
                <li key={id} className="flex items-center justify-between gap-3 py-2">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className="size-3 rounded-full"
                      style={{ background: skin.swatch.accent }}
                    />
                    {skin.name}
                  </span>
                  <span className="text-muted-foreground text-xs">{skin.windowLabel}</span>
                </li>
              )
            })}
          </ul>
          <SettingSwitch
            id="festival-solar-terms"
            title="二十四节气"
            hint="节气当天换上应季装扮，与节日同一天时以节日为准"
            label="切换节气皮肤"
            checked={solarTermsEnabled}
            onCheckedChange={setSolarTermsEnabled}
          />
          {solarTermsEnabled && today && (
            <SolarTermSchedule today={today} todayKey={activeSkin.id} />
          )}
        </div>
      ) : (
        <div ref={manualListRef} className="space-y-4">
          <p
            className="bg-muted/50 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm"
            role="status"
          >
            <SkinSwatch skin={manualSkinInfo} className="size-5 rounded-md" />
            <span>
              当前固定使用「{manualSkinInfo.name}」{manualSkin === 'default' && '（不装饰）'}
            </span>
          </p>
          <p className="text-muted-foreground text-xs font-medium">节日</p>
          <div role="group" aria-label="节日" className="grid grid-cols-2 gap-2">
            {FESTIVAL_SKIN_ORDER.map(id => {
              const skin = FESTIVAL_SKINS[id]
              const selected = manualSkin === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setManualSkin(id)}
                  className={cn(
                    'flex min-h-14 items-center gap-2.5 rounded-lg border p-2 text-left transition-colors',
                    selected ? 'border-primary bg-primary/10' : 'hover:bg-muted'
                  )}
                >
                  <SkinSwatch skin={skin} className="size-9" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-medium">{skin.name}</span>
                    <span className="text-muted-foreground line-clamp-2 text-xs">
                      {skin.windowLabel}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          <div role="group" aria-label="二十四节气" className="space-y-2">
            <p className="text-muted-foreground text-xs font-medium">二十四节气</p>
            <div className="grid grid-cols-4 gap-1.5">
              {SOLAR_TERM_SKIN_ORDER.map(id => {
                const skin = FESTIVAL_SKINS[id]
                const selected = manualSkin === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setManualSkin(id)}
                    className={cn(
                      'flex min-h-10 items-center gap-1.5 rounded-lg border px-1.5 text-sm transition-colors',
                      selected ? 'border-primary bg-primary/10 font-medium' : 'hover:bg-muted'
                    )}
                  >
                    <SkinSwatch skin={skin} className="size-6 rounded-md" />
                    {skin.name}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <SettingSwitch
        id="festival-effects"
        title="节日动效"
        hint="飘雪、彩带、花瓣、落叶等飘落元素"
        label="切换节日动效"
        checked={effectsEnabled}
        onCheckedChange={setEffectsEnabled}
      />
      <SettingSwitch
        id="festival-greeting"
        title="首页祝福语"
        hint="关闭后标题保持 DogeOW"
        label="切换首页祝福语"
        checked={greetingEnabled}
        onCheckedChange={setGreetingEnabled}
      />
    </div>
  )
}
