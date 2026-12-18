'use client'

import { useSyncExternalStore } from 'react'

const beijingFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/** 对齐到整秒通知，避免 setInterval 漂移导致跳秒 */
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>
  const schedule = () => {
    timer = setTimeout(
      () => {
        onChange()
        schedule()
      },
      1000 - (Date.now() % 1000)
    )
  }
  schedule()
  return () => clearTimeout(timer)
}

function getSnapshot(): string {
  const parts = Object.fromEntries(
    beijingFormatter.formatToParts(new Date()).map(({ type, value }) => [type, value])
  )
  return `${parts.month}月${parts.day}日 ${parts.hour}:${parts.minute}:${parts.second}`
}

// 服务端不渲染时间，避免与客户端时间不一致导致水合告警
const getServerSnapshot = () => null

/** 当前北京时间（M月D日 HH:mm:ss），与访客所在时区无关；服务端渲染时为 null */
export function useBeijingTime(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
