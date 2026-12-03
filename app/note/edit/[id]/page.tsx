'use client'

import {
  useState,
  useEffect,
  useCallback,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react'
import { createMutation } from '@/lib/api'
import { logger } from '@/lib/logger'
import { useParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import { toast } from 'sonner'
import { useNoteLoader } from '../../hooks/useNoteLoader'
import { useNoteContent } from '../../hooks/useNoteContent'
import { useNoteShortcuts } from '../../hooks/useNoteShortcuts'
import { useNoteAutosave } from '../../hooks/useNoteAutosave'
import { useUnsavedChangesGuard } from '../../hooks/useUnsavedChangesGuard'
import type { NoteSaveState } from '../../components/NoteSaveStatus'
import { NoteEditorToolbar } from '../../components/NoteEditorToolbar'
import { NoteLoadingState } from '../../components/NoteLoadingState'
import { NoteErrorState } from '../../components/NoteErrorState'
import { PageContainer } from '@/components/layout'
import { NoteSectionHeader } from '../../components/NoteSectionHeader'
import {
  addInFlightNoteMutation,
  hasInFlightNoteMutation as getHasInFlightNoteMutation,
  removeInFlightNoteMutation,
  subscribeToInFlightNoteMutations,
} from './noteMutationLockStore'

// 使用dynamic import避免服务端渲染问题
const TailwindAdvancedEditor = dynamic(() => import('@/components/novel-editor'), { ssr: false })

interface Note {
  id: number
  title: string
  content: string
  content_markdown: string
  is_draft: boolean
}

// 笔记编辑页面
export default function EditNotePage() {
  const { id } = useParams()
  const noteId = id ? (Array.isArray(id) ? id[0] : id) : ''
  const { note, loading, error } = useNoteLoader(noteId)
  const { getCurrentContent } = useNoteContent()
  const [clientReady, setClientReady] = useState(false)
  const [title, setTitle] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isPrivate, setIsPrivate] = useState(false) // 隐私状态
  // 未保存/自动保存状态
  const [isDirty, setIsDirty] = useState(false)
  const [changeVersion, setChangeVersion] = useState(0)
  const [saveState, setSaveState] = useState<NoteSaveState>('idle')
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)
  const [wordCount, setWordCount] = useState(0)
  const changeVersionRef = useRef(0)
  const activeNoteIdRef = useRef(noteId)
  const previousNoteIdRef = useRef(noteId)
  const noteSessionRef = useRef(0)
  const isMountedRef = useRef(true)
  const mutationInFlightRef = useRef(false)
  const hasInFlightNoteMutation = useSyncExternalStore(
    subscribeToInFlightNoteMutations,
    () => getHasInFlightNoteMutation(noteId),
    () => false
  )

  useLayoutEffect(() => {
    activeNoteIdRef.current = noteId

    if (previousNoteIdRef.current !== noteId) {
      previousNoteIdRef.current = noteId
      noteSessionRef.current += 1
      mutationInFlightRef.current = false
      setIsSaving(false)
      setIsDirty(false)
      setSaveState('idle')
      setLastSavedAt(null)
    }
  }, [noteId])

  // 标题或正文被用户修改
  const markDirty = useCallback(() => {
    changeVersionRef.current += 1
    setChangeVersion(changeVersionRef.current)
    setIsDirty(true)
    setSaveState('dirty')
  }, [])

  const handleTitleChange = useCallback(
    (value: string) => {
      setTitle(value)
      markDirty()
    },
    [markDirty]
  )

  const handleEditorStatusChange = useCallback(
    ({ wordCount: count }: { saveStatus: string; wordCount?: number }) => {
      setWordCount(count ?? 0)
    },
    []
  )

  // 保存成功后：若请求期间没有新的修改，才清除未保存标记
  const markSaved = useCallback((requestVersion: number) => {
    setLastSavedAt(new Date())
    if (changeVersionRef.current === requestVersion) {
      setIsDirty(false)
      setSaveState('saved')
    } else {
      setSaveState('dirty')
    }
  }, [])

  useEffect(() => {
    // 标记客户端组件已加载
    setClientReady(true)
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (loading || !note) {
      setTitle('')
      setIsPrivate(false)
      return
    }

    if (note) {
      setTitle(note.title)
      setIsPrivate(note.is_draft) // 设置初始隐私状态
    }
  }, [loading, note])

  // 切换隐私状态
  const handleTogglePrivacy = useCallback(async () => {
    const requestNoteId = noteId
    const requestSession = noteSessionRef.current

    if (
      loading ||
      !note ||
      mutationInFlightRef.current ||
      getHasInFlightNoteMutation(requestNoteId)
    ) {
      return
    }

    if (activeNoteIdRef.current !== requestNoteId || noteSessionRef.current !== requestSession) {
      return
    }

    if (!title.trim()) {
      toast.error('请输入笔记标题')
      return
    }

    const { content, markdown } = getCurrentContent()
    const newPrivacyStatus = !isPrivate
    const requestVersion = changeVersionRef.current

    try {
      mutationInFlightRef.current = true
      addInFlightNoteMutation(requestNoteId)
      setIsSaving(true)

      const data = {
        title: title.trim(),
        content,
        content_markdown: markdown,
        is_draft: newPrivacyStatus, // 私密状态对应 is_draft
      }

      const updateNote = createMutation<Note>(`/notes/${noteId}`, 'PUT', { handleError: false })
      await updateNote(data)

      if (
        !isMountedRef.current ||
        activeNoteIdRef.current !== requestNoteId ||
        noteSessionRef.current !== requestSession
      ) {
        return
      }

      setIsPrivate(newPrivacyStatus)
      markSaved(requestVersion)
      toast.success(newPrivacyStatus ? '已私密' : '已公开')
    } catch (error) {
      if (
        !isMountedRef.current ||
        activeNoteIdRef.current !== requestNoteId ||
        noteSessionRef.current !== requestSession
      ) {
        return
      }

      logger.error('切换隐私状态错误:', error)
      toast.error('操作失败')
    } finally {
      removeInFlightNoteMutation(requestNoteId)
      if (isMountedRef.current && activeNoteIdRef.current === requestNoteId) {
        if (noteSessionRef.current === requestSession) {
          mutationInFlightRef.current = false
        }

        setIsSaving(getHasInFlightNoteMutation(requestNoteId))
      }
    }
  }, [title, noteId, isPrivate, getCurrentContent, loading, note, markSaved])

  // 保存笔记（silent 用于自动保存，不弹成功提示）
  const handleSave = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent ?? false
      const requestNoteId = noteId
      const requestSession = noteSessionRef.current

      if (
        loading ||
        !note ||
        mutationInFlightRef.current ||
        getHasInFlightNoteMutation(requestNoteId)
      ) {
        return
      }

      if (activeNoteIdRef.current !== requestNoteId || noteSessionRef.current !== requestSession) {
        return
      }

      if (!title.trim()) {
        if (!silent) toast.error('请输入笔记标题')
        return
      }

      const { content, markdown } = getCurrentContent()
      const requestVersion = changeVersionRef.current

      try {
        setSaveState('saving')
        mutationInFlightRef.current = true
        addInFlightNoteMutation(requestNoteId)
        setIsSaving(true)

        const data = {
          title: title.trim(),
          content,
          content_markdown: markdown,
          is_draft: isPrivate, // 保持当前隐私状态
        }

        const updateNote = createMutation<Note>(`/notes/${noteId}`, 'PUT', { handleError: false })
        await updateNote(data)

        if (
          !isMountedRef.current ||
          activeNoteIdRef.current !== requestNoteId ||
          noteSessionRef.current !== requestSession
        ) {
          return
        }

        markSaved(requestVersion)
        if (!silent) toast.success('笔记已更新')
      } catch (error) {
        if (
          !isMountedRef.current ||
          activeNoteIdRef.current !== requestNoteId ||
          noteSessionRef.current !== requestSession
        ) {
          return
        }

        logger.error('保存笔记错误:', error)
        setSaveState('error')
        toast.error(silent ? '自动保存失败' : '保存失败')
      } finally {
        removeInFlightNoteMutation(requestNoteId)
        if (isMountedRef.current && activeNoteIdRef.current === requestNoteId) {
          if (noteSessionRef.current === requestSession) {
            mutationInFlightRef.current = false
          }

          setIsSaving(getHasInFlightNoteMutation(requestNoteId))
        }
      }
    },
    [title, noteId, isPrivate, getCurrentContent, loading, note, markSaved]
  )

  const handleManualSave = useCallback(() => {
    void handleSave()
  }, [handleSave])

  // 停止输入 2 秒后自动保存；保存失败后等待下一次修改再重试，避免反复弹错
  useNoteAutosave({
    enabled: Boolean(note) && !loading && Boolean(title.trim()) && saveState !== 'error',
    isDirty,
    changeVersion,
    onSave: () => {
      void handleSave({ silent: true })
    },
  })

  const saveDraft = useCallback(async () => {
    await handleSave({ silent: true })
  }, [handleSave])

  useUnsavedChangesGuard(isDirty, saveDraft)

  // 添加快捷键支持
  useNoteShortcuts({
    title,
    isSaving: isSaving || loading || !note || hasInFlightNoteMutation,
    onSave: handleManualSave,
    onTogglePrivacy: handleTogglePrivacy,
  })

  if (loading) {
    return <NoteLoadingState />
  }

  if (error) {
    return <NoteErrorState message={error} variant="error" />
  }

  if (!note) {
    return <NoteErrorState message="找不到笔记" variant="warning" />
  }

  return (
    <PageContainer maxWidth="5xl">
      <NoteSectionHeader title="编辑笔记" className="sr-only" />
      <div className="flex justify-center pt-3 sm:pt-5">
        <div className="w-full max-w-screen-lg" data-note-editor-root>
          <NoteEditorToolbar
            title={title}
            isPrivate={isPrivate}
            isSaving={isSaving || hasInFlightNoteMutation}
            onTitleChange={handleTitleChange}
            onSave={handleManualSave}
            onTogglePrivacy={handleTogglePrivacy}
            saveState={saveState}
            lastSavedAt={lastSavedAt}
            wordCount={wordCount}
            backHref={`/note/${noteId}`}
            backLabel="返回笔记详情"
          />

          {/* Novel 编辑器 */}
          {clientReady && (
            <TailwindAdvancedEditor
              showStatusBar={false}
              onContentChange={markDirty}
              onStatusChange={handleEditorStatusChange}
            />
          )}
        </div>
      </div>
    </PageContainer>
  )
}
