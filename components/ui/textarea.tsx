import * as React from 'react'

import { cn } from '@/lib/helpers'

// ✅ 显式导出 Props 类型
export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        data-slot="textarea"
        className={cn(
          'border-input bg-card placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/25 aria-invalid:border-destructive aria-invalid:ring-destructive/20 flex field-sizing-content min-h-20 w-full rounded-2xl border-[1.5px] px-3.5 py-2.5 text-base shadow-xs transition-[border-color,box-shadow,background-color] outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
          className
        )}
        {...props}
      />
    )
  }
)

Textarea.displayName = 'Textarea'

export { Textarea }
