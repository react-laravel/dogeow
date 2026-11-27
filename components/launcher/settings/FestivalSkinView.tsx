'use client'

import { Switch } from '@/components/ui/switch'
import { useFestivalSkin } from '@/hooks/useFestivalSkin'
import { FESTIVAL_SKINS, FESTIVAL_SKIN_ORDER } from '@/lib/festival/festivals'
import { cn } from '@/lib/helpers'
import { useFestivalSkinStore, type FestivalSkinMode } from '@/stores/festivalSkinStore'

const MODE_OPTIONS: Array<{ value: FestivalSkinMode; label: string }> = [
  { value: 'auto', label: '跟随节日' },
  { value: 'manual', label: '手动选择' },
]

/** 设置 › 节日：节日皮肤的切换方式、手动选择与动效开关 */
export function FestivalSkinView() {
  const mode = useFestivalSkinStore(state => state.mode)
  const manualSkin = useFestivalSkinStore(state => state.manualSkin)
  const effectsEnabled = useFestivalSkinStore(state => state.effectsEnabled)
  const greetingEnabled = useFestivalSkinStore(state => state.greetingEnabled)
  const setMode = useFestivalSkinStore(state => state.setMode)
  const setManualSkin = useFestivalSkinStore(state => state.setManualSkin)
  const setEffectsEnabled = useFestivalSkinStore(state => state.setEffectsEnabled)
  const setGreetingEnabled = useFestivalSkinStore(state => state.setGreetingEnabled)
  const { skin: activeSkin, today } = useFestivalSkin()

  return (
    <div className="flex flex-col space-y-4">
      <p className="text-muted-foreground text-xs leading-5">
        节日当天首页自动换上对应的装扮，也可以手动挑一套。只影响首页，不会改动你保存的主题色。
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
                ? '今天没有节日，首页使用平时的主题。'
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
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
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
                <span
                  aria-hidden
                  className="relative size-9 shrink-0 rounded-lg ring-1 ring-black/10 ring-inset"
                  style={{ background: skin.swatch.background }}
                >
                  <span
                    className="absolute top-1.5 left-1.5 size-2 rounded-full"
                    style={{ background: skin.swatch.dot }}
                  />
                  <span
                    className="absolute right-1.5 bottom-1.5 size-3 rounded-full"
                    style={{ background: skin.swatch.accent }}
                  />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-sm font-medium">{skin.name}</span>
                  <span className="text-muted-foreground truncate text-xs">{skin.windowLabel}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}

      <div className="border-t pt-3">
        <div className="flex w-full items-center justify-between gap-2 rounded-lg p-2">
          <span className="flex flex-col">
            <span className="text-sm font-medium">节日动效</span>
            <span className="text-muted-foreground text-xs">飘雪、彩带、爱心等飘落元素</span>
          </span>
          <Switch
            id="festival-effects"
            checked={effectsEnabled}
            onCheckedChange={setEffectsEnabled}
            aria-label="切换节日动效"
          />
        </div>
      </div>
      <div className="border-t pt-3">
        <div className="flex w-full items-center justify-between gap-2 rounded-lg p-2">
          <span className="flex flex-col">
            <span className="text-sm font-medium">首页祝福语</span>
            <span className="text-muted-foreground text-xs">关闭后标题保持 DogeOW</span>
          </span>
          <Switch
            id="festival-greeting"
            checked={greetingEnabled}
            onCheckedChange={setGreetingEnabled}
            aria-label="切换首页祝福语"
          />
        </div>
      </div>
    </div>
  )
}
