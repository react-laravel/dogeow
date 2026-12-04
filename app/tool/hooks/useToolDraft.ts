import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

type DraftStorage = 'session' | 'local'

const getStorage = (kind: DraftStorage): Storage | null => {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

export const draftKey = (key: string) => `tool-draft:${key}`

/** 读取草稿；不存在或解析失败时返回 fallback */
export function readDraft<T>(key: string, fallback: T, kind: DraftStorage = 'session'): T {
  try {
    const raw = getStorage(kind)?.getItem(draftKey(key))
    return raw == null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeDraft<T>(key: string, value: T, kind: DraftStorage = 'session'): void {
  try {
    getStorage(kind)?.setItem(draftKey(key), JSON.stringify(value))
  } catch {
    // 存储不可用或超出配额时忽略，不影响使用
  }
}

/**
 * 和 useState 一样，但会把值保存为草稿：
 * 切换工具（组件重新挂载）后输入不会丢失。
 * 默认存 sessionStorage（关闭标签页即清除），偏好类设置可用 'local'。
 */
export function useToolDraft<T>(
  key: string,
  initial: T,
  kind: DraftStorage = 'session'
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readDraft(key, initial, kind))

  useEffect(() => {
    writeDraft(key, value, kind)
  }, [key, value, kind])

  return [value, setValue]
}
