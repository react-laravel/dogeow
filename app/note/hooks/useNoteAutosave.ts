import { useEffect, useRef } from 'react'

interface UseNoteAutosaveOptions {
  /** 是否允许自动保存（例如笔记已加载且标题不为空） */
  enabled: boolean
  isDirty: boolean
  /** 每次内容变化递增，用于在持续输入时重置计时 */
  changeVersion: number
  onSave: () => void
  delay?: number
}

/** 停止输入一段时间后自动保存 */
export function useNoteAutosave({
  enabled,
  isDirty,
  changeVersion,
  onSave,
  delay = 2000,
}: UseNoteAutosaveOptions) {
  const onSaveRef = useRef(onSave)

  useEffect(() => {
    onSaveRef.current = onSave
  }, [onSave])

  useEffect(() => {
    if (!enabled || !isDirty) return
    const timer = window.setTimeout(() => onSaveRef.current(), delay)
    return () => window.clearTimeout(timer)
  }, [enabled, isDirty, changeVersion, delay])
}
