'use client'

import React, { memo, useMemo, useState } from 'react'
import { ArrowUpDown, Eraser } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/helpers'
import { useToolDraft } from '@/app/tool/hooks/useToolDraft'
import {
  buildInlineLines,
  buildSplitLines,
  countDiffStats,
  keepSpace,
  type DiffLine,
  type InlineDiffLine,
} from './text-diff/diffUtils'

type ViewMode = 'split' | 'inline'

/** 手机屏幕左右分栏过窄，默认用同行对比 */
const getDefaultViewMode = (): ViewMode => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'split'
  return window.matchMedia('(max-width: 639px)').matches ? 'inline' : 'split'
}

const cellBase = 'min-w-0 px-3 py-0.5 whitespace-pre-wrap break-all'

function DiffView({ lines }: { lines: DiffLine[] }) {
  return (
    <div
      className="border-border bg-muted/30 divide-border/40 overflow-auto rounded-md border font-mono text-sm"
      data-testid="diff-split"
    >
      {lines.map((line, i) => (
        <div key={i} className="grid grid-cols-2">
          <div
            className={cn(
              cellBase,
              'border-border border-r',
              (line.type === 'remove' || line.type === 'change') &&
                'bg-red-500/20 text-red-700 dark:text-red-300',
              line.left === null && 'bg-muted/40'
            )}
          >
            {line.left || ' '}
          </div>
          <div
            className={cn(
              cellBase,
              (line.type === 'add' || line.type === 'change') &&
                'bg-green-500/20 text-green-700 dark:text-green-300',
              line.right === null && 'bg-muted/40'
            )}
          >
            {line.right || ' '}
          </div>
        </div>
      ))}
    </div>
  )
}

function InlineDiffView({ lines }: { lines: InlineDiffLine[] }) {
  return (
    <div
      className="border-border bg-muted/30 overflow-auto rounded-md border font-mono text-sm"
      data-testid="diff-inline"
    >
      {lines.map((line, i) => (
        <div key={i} className="flex min-w-0 px-3 py-0.5">
          <span className="text-muted-foreground mr-3 shrink-0 text-xs select-none">
            {line.lineNum}
          </span>
          <span className="break-all whitespace-pre-wrap">
            {line.parts.map((part, j) => (
              <span
                key={j}
                className={cn(
                  part.type === 'remove' &&
                    'bg-red-500/20 text-red-700 line-through dark:text-red-300',
                  part.type === 'add' && 'bg-green-500/20 text-green-700 dark:text-green-300'
                )}
              >
                {part.value}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}

const textareaClass =
  'border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring h-36 w-full resize-y rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2 md:h-52'

const TextDiffContent: React.FC = () => {
  // 输入保存为草稿，切换到其他工具再回来不会丢失
  const [oldValue, setOldValue] = useToolDraft('text-diff:old', '')
  const [newValue, setNewValue] = useToolDraft('text-diff:new', '')
  const [addSpace, setAddSpace] = useState(false)
  const [ignoreWhitespace, setIgnoreWhitespace] = useToolDraft('text-diff:ignore-ws', false)
  const [viewMode, setViewMode] = useState<ViewMode>(getDefaultViewMode)

  const handleOldChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value
    setOldValue(addSpace ? keepSpace(v) : v)
  }

  const handleNewChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value
    setNewValue(addSpace ? keepSpace(v) : v)
  }

  const toggleSpace = (checked: boolean) => {
    setAddSpace(checked)
    if (checked) {
      if (oldValue) setOldValue(keepSpace(oldValue))
      if (newValue) setNewValue(keepSpace(newValue))
    }
  }

  const handleSwap = () => {
    setOldValue(newValue)
    setNewValue(oldValue)
  }

  const handleClear = () => {
    setOldValue('')
    setNewValue('')
  }

  const splitLines = useMemo(
    () => buildSplitLines(oldValue, newValue, { ignoreWhitespace }),
    [oldValue, newValue, ignoreWhitespace]
  )
  const inlineLines = useMemo(() => buildInlineLines(oldValue, newValue), [oldValue, newValue])
  const stats = useMemo(() => countDiffStats(splitLines), [splitLines])

  const isEmpty = !oldValue && !newValue
  // 忽略首尾空白时，仅缩进/行尾空格不同也视为相同
  const isIdentical =
    !isEmpty && (oldValue === newValue || (stats.added === 0 && stats.removed === 0))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Switch
            id="text-diff-space"
            checked={addSpace}
            onCheckedChange={toggleSpace}
            aria-label="中英文加空格"
          />
          <Label htmlFor="text-diff-space" className="cursor-pointer text-sm font-normal">
            中英文之间加空格
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="text-diff-ignore-ws"
            checked={ignoreWhitespace}
            onCheckedChange={setIgnoreWhitespace}
            aria-label="忽略行首尾空白"
          />
          <Label htmlFor="text-diff-ignore-ws" className="cursor-pointer text-sm font-normal">
            忽略首尾空白
          </Label>
        </div>
        <Tabs value={viewMode} onValueChange={v => setViewMode(v as ViewMode)}>
          <TabsList className="bg-muted/40 h-10 gap-1 p-1">
            <TabsTrigger value="split" className="h-8 px-3 text-xs">
              分行对比
            </TabsTrigger>
            <TabsTrigger value="inline" className="h-8 px-3 text-xs">
              同行对比
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="text-diff-old" className="text-muted-foreground text-xs">
            原文 / 旧内容
          </Label>
          <textarea
            id="text-diff-old"
            value={oldValue}
            placeholder="请输入要对比的旧内容"
            onChange={handleOldChange}
            className={textareaClass}
            spellCheck={false}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="text-diff-new" className="text-muted-foreground text-xs">
            对比 / 新内容
          </Label>
          <textarea
            id="text-diff-new"
            value={newValue}
            placeholder="请输入要对比的新内容"
            onChange={handleNewChange}
            className={textareaClass}
            spellCheck={false}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="h-9" onClick={handleSwap} disabled={isEmpty}>
          <ArrowUpDown className="mr-1.5 h-4 w-4" />
          交换左右
        </Button>
        <Button variant="outline" className="h-9" onClick={handleClear} disabled={isEmpty}>
          <Eraser className="mr-1.5 h-4 w-4" />
          清空
        </Button>
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label className="text-muted-foreground text-xs">
            {viewMode === 'split'
              ? '对比结果（左：删除/红，右：新增/绿）'
              : '对比结果（红色：删除，绿色：新增）'}
          </Label>
          {!isEmpty && !isIdentical && (
            <span className="text-xs" aria-live="polite">
              <span className="text-green-700 dark:text-green-300">+{stats.added} 行</span>
              <span className="text-muted-foreground mx-1">/</span>
              <span className="text-red-700 dark:text-red-300">-{stats.removed} 行</span>
            </span>
          )}
        </div>
        {isEmpty || isIdentical ? (
          <div className="border-border/60 text-muted-foreground flex min-h-[120px] items-center justify-center rounded-md border border-dashed px-4 text-center text-sm">
            {isEmpty ? '在上方输入两段文本，差异会实时显示在这里' : '两段文本完全相同'}
          </div>
        ) : (
          <div className="max-h-[50vh] min-h-[120px] overflow-auto">
            {viewMode === 'split' ? (
              <DiffView lines={splitLines} />
            ) : (
              <InlineDiffView lines={inlineLines} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const TextDiff = memo(TextDiffContent)
TextDiff.displayName = 'TextDiff'

export default TextDiff
