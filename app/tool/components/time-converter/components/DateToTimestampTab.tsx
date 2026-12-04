import React, { memo } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import type { CopyType } from '../constants'
import { ResultField } from './ResultField'
import { isErrorOutput } from '../utils/conversionUtils'

interface DateToTimestampTabProps {
  inputDateTime: string
  outputTimestamp: string
  copyStates: { [k in CopyType]: boolean }
  onInputDateTimeChange: (value: string) => void
  onUseCurrent: () => void
  onCopy: (text: string, type: CopyType) => void
}

export const DateToTimestampTab = memo<DateToTimestampTabProps>(
  ({ inputDateTime, outputTimestamp, copyStates, onInputDateTimeChange, onUseCurrent, onCopy }) => {
    const hasResult = Boolean(outputTimestamp) && !isErrorOutput(outputTimestamp)
    const milliseconds = hasResult ? `${outputTimestamp}000` : ''

    return (
      <Card className="border-border/60 bg-background/80 shadow-sm">
        <CardContent className="space-y-3 pt-4">
          <div className="grid gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="input-datetime" className="text-sm font-medium">
                日期时间
              </Label>
              <div className="flex gap-2">
                <Input
                  id="input-datetime"
                  placeholder="2026-01-31 08:00:00"
                  value={inputDateTime}
                  onChange={e => onInputDateTimeChange(e.target.value)}
                  autoComplete="off"
                  className="flex-1 font-mono"
                />
                <Button onClick={onUseCurrent} variant="outline" className="h-10 whitespace-nowrap">
                  使用当前
                </Button>
              </div>
              <p className="text-muted-foreground text-xs">支持 yyyy-M-d 或 yyyy-MM-dd HH:mm:ss</p>
            </div>

            <ResultField
              id="output-timestamp"
              label="时间戳结果（秒）"
              value={outputTimestamp}
              placeholder="输入日期自动转换"
              copied={copyStates.timestamp}
              onCopy={() => onCopy(outputTimestamp, 'timestamp')}
            />

            {hasResult && (
              <ResultField
                id="output-milliseconds"
                label="毫秒"
                value={milliseconds}
                placeholder=""
                copied={copyStates.milliseconds}
                onCopy={() => onCopy(milliseconds, 'milliseconds')}
              />
            )}
          </div>
        </CardContent>
      </Card>
    )
  }
)

DateToTimestampTab.displayName = 'DateToTimestampTab'
