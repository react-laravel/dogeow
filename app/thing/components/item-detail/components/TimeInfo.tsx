import { formatDate, formatDateTime, calculateDaysDifference } from '@/lib/helpers/dateUtils'
import type { Item } from '@/app/thing/types'

// 时间信息组件
const TimeRow = ({
  label,
  value,
  days,
}: {
  label: string
  value: string
  days?: number | null
}) => (
  <div className="bg-background flex items-center justify-between gap-3 rounded-lg border p-3 shadow-sm">
    <div className="min-w-0">
      <h3 className="text-muted-foreground text-xs font-medium">{label}</h3>
      <p className="truncate text-sm font-semibold">{value}</p>
    </div>
    {days != null ? (
      <span className="text-muted-foreground bg-muted shrink-0 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap">
        {days}天
      </span>
    ) : null}
  </div>
)

export const TimeInfo = ({ item }: { item: Item }) => {
  return (
    <div className="space-y-3">
      {item.expiry_date && (
        <TimeRow
          label="过期日期"
          value={formatDate(item.expiry_date)}
          days={calculateDaysDifference(item.created_at, item.expiry_date) ?? 0}
        />
      )}
      <TimeRow label="创建时间" value={formatDateTime(item.created_at)} />
      <TimeRow
        label="更新时间"
        value={formatDateTime(item.updated_at)}
        days={calculateDaysDifference(item.created_at, item.updated_at) ?? 0}
      />
    </div>
  )
}
