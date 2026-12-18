'use client'

import { useBeijingTime } from '@/hooks/useBeijingTime'

/** 接在日期行末尾的北京时间；独立成组件，每秒只重渲染这一小段 */
export function BeijingTime() {
  const beijingTime = useBeijingTime()

  if (!beijingTime) return null

  return (
    <>
      {' · '}
      <span className="inline-block whitespace-nowrap tabular-nums" data-testid="beijing-time">
        北京时间 {beijingTime}
      </span>
    </>
  )
}
