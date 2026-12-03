import type { ReactNode } from 'react'
import { cn } from '@/lib/helpers'

interface OptionCardProps {
  selected: boolean
  onSelect: () => void
  label: ReactNode
  description?: ReactNode
  /** 左侧图标或国旗，统一 20px */
  icon?: ReactNode
  disabled?: boolean
  className?: string
}

/**
 * 「从几项里选一项」的统一选项卡片：设置里的颜色、语言、播放方式等都用它，
 * 保证高度、圆角、间距和选中样式一致。
 */
export function OptionCard({
  selected,
  onSelect,
  label,
  description,
  icon,
  disabled,
  className,
}: OptionCardProps) {
  return (
    <button
      type="button"
      data-slot="option-card"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'flex min-h-11 w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        selected ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/70',
        className
      )}
    >
      {icon && (
        <span className="flex size-5 shrink-0 items-center justify-center [&_svg]:size-5">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cn('block text-sm font-medium', selected && 'text-primary')}>{label}</span>
        {description && (
          <span className="text-muted-foreground mt-0.5 block text-xs leading-5">
            {description}
          </span>
        )}
      </span>
    </button>
  )
}
