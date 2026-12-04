import React, { memo } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/helpers'
import { FORMAT_PRESETS } from '../constants'
import type { CopyType } from '../constants'
import { ResultField } from './ResultField'
import { describeTimestamp } from '../utils/conversionUtils'

interface TimestampToDateTabProps {
  timestamp: string
  dateTime: string
  dateFormat: string
  copyStates: { [k in CopyType]: boolean }
  onTimestampChange: (value: string) => void
  onDateFormatChange: (value: string) => void
  onUseCurrent: () => void
  onCopy: (text: string, type: CopyType) => void
}

export const TimestampToDateTab = memo<TimestampToDateTabProps>(
  ({
    timestamp,
    dateTime,
    dateFormat,
    copyStates,
    onTimestampChange,
    onDateFormatChange,
    onUseCurrent,
    onCopy,
  }) => {
    const description = describeTimestamp(timestamp)

    return (
      <Card className="border-border/60 bg-background/80 shadow-sm">
        <CardContent className="space-y-3 pt-4">
          <div className="grid gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="timestamp" className="text-sm font-medium">
                时间戳
              </Label>
              <div className="flex gap-2">
                <Input
                  id="timestamp"
                  value={timestamp}
                  onChange={e => onTimestampChange(e.target.value)}
                  placeholder="秒或毫秒时间戳"
                  inputMode="numeric"
                  autoComplete="off"
                  className="flex-1 font-mono"
                />
                <Button onClick={onUseCurrent} variant="outline" className="h-10 whitespace-nowrap">
                  使用当前
                </Button>
              </div>
              {description && (
                <p className="text-muted-foreground text-xs" data-testid="timestamp-hint">
                  识别为{description.unit}级 · {description.relative}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="format" className="text-sm font-medium">
                日期格式
              </Label>
              <Input
                id="format"
                placeholder="yyyy-MM-dd HH:mm:ss"
                value={dateFormat}
                onChange={e => onDateFormatChange(e.target.value)}
                autoComplete="off"
                className="font-mono"
              />
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="常用格式">
                {FORMAT_PRESETS.map(preset => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => onDateFormatChange(preset.value)}
                    aria-pressed={dateFormat === preset.value}
                    title={preset.value}
                    className={cn(
                      'h-8 rounded-full border px-3 text-xs transition-colors',
                      dateFormat === preset.value
                        ? 'border-primary/50 bg-primary/10 text-foreground'
                        : 'border-border/60 text-muted-foreground hover:bg-muted/60'
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <ResultField
              id="datetime"
              label="转换结果"
              value={dateTime}
              placeholder="输入时间戳自动转换"
              copied={copyStates.dateTime}
              onCopy={() => onCopy(dateTime, 'dateTime')}
            />
          </div>
        </CardContent>
      </Card>
    )
  }
)

TimestampToDateTab.displayName = 'TimestampToDateTab'
