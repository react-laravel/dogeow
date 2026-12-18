'use client'

import { useSyncExternalStore } from 'react'

const beijingFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** 每到整分钟通知一次，避免每秒重渲染 */
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>
  const schedule = () => {
    timer = setTimeout(
      () => {
        onChange()
        schedule()
      },
      60_000 - (Date.now() % 60_000)
    )
  }
  schedule()
  return () => clearTimeout(timer)
}

const getSnapshot = () => beijingFormatter.format(new Date())
// 服务端不渲染时间，避免与客户端时间不一致导致水合告警
const getServerSnapshot = () => null

/** 当前北京时间（HH:mm），与访客所在时区无关；服务端渲染时为 null */
export function useBeijingTime(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
