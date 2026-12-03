import React, { memo } from 'react'
import { Copy, Check, AlertCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/helpers'
import { isErrorOutput } from '../utils/conversionUtils'

interface ResultFieldProps {
  id: string
  label: string
  value: string
  placeholder: string
  copied: boolean
  onCopy: () => void
}

/**
 * 转换结果输入框：错误提示单独以红色文字展示，不混入结果，也不允许复制
 */
export const ResultField = memo<ResultFieldProps>(
  ({ id, label, value, placeholder, copied, onCopy }) => {
    const isError = isErrorOutput(value)
    const errorId = `${id}-error`

    return (
      <div className="space-y-1.5">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <div className="flex">
          <Input
            id={id}
            readOnly
            value={isError ? '' : value}
            aria-invalid={isError || undefined}
            aria-describedby={isError ? errorId : undefined}
            className={cn(
              'bg-muted/40 rounded-r-none font-mono',
              isError && 'border-destructive/60'
            )}
            placeholder={placeholder}
          />
          <Button
            variant="outline"
            className="h-10 w-11 rounded-l-none border-l-0 px-0"
            onClick={onCopy}
            disabled={!value || isError}
            aria-label={copied ? '已复制' : `复制${label}`}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>
        {isError && (
          <p id={errorId} role="alert" className="text-destructive flex items-center gap-1 text-xs">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {value}
          </p>
        )}
      </div>
    )
  }
)

ResultField.displayName = 'ResultField'
