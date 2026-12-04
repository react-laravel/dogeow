import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/helpers'

interface DashboardNavItemProps {
  icon: LucideIcon
  label: string
  active?: boolean
  onSelect: () => void
  /** 'list' 用于桌面侧栏，'chip' 用于手机端横向滚动的标签 */
  variant?: 'list' | 'chip'
}

export function DashboardNavItem({
  icon: Icon,
  label,
  active,
  onSelect,
  variant = 'list',
}: DashboardNavItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'focus-visible:ring-ring flex items-center text-sm transition-colors outline-none focus-visible:ring-2',
        variant === 'list'
          ? 'w-full gap-3 rounded-lg px-3 py-2.5 text-left'
          : 'h-9 shrink-0 gap-1.5 rounded-full border px-3.5 whitespace-nowrap',
        active
          ? variant === 'list'
            ? 'bg-primary/10 text-primary font-medium'
            : 'bg-primary/10 text-primary border-primary/30 font-medium'
          : variant === 'list'
            ? 'text-muted-foreground hover:bg-muted hover:text-foreground'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground border-border/70'
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      {label}
    </button>
  )
}
