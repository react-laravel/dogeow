import { cn } from '@/lib/helpers'

interface PageTitleProps {
  children: React.ReactNode
  className?: string
}

/**
 * 统一的页面标题组件
 *
 * 所有页面的一级标题统一为 text-2xl（桌面 text-3xl）font-semibold，保证视觉一致性。
 * 调用方只传布局类（截断、换行、外边距），不要再改字号字重。
 */
export function PageTitle({ children, className }: PageTitleProps) {
  return (
    <h1
      data-slot="page-title"
      className={cn('text-2xl font-semibold tracking-tight sm:text-3xl', className)}
    >
      {children}
    </h1>
  )
}
