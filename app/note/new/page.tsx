'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { toast } from 'sonner'
import { apiRequest } from '@/lib/api'
import { mutate } from 'swr'
import { logger } from '@/lib/logger'
import { normalizeNote } from '../utils/api'
import { PageContainer } from '@/components/layout'
import { NoteSectionHeader } from '../components/NoteSectionHeader'
import { NoteEditorToolbar } from '../components/NoteEditorToolbar'
import { NoteMetaFields } from '../components/NoteMetaFields'
import { useNoteShortcuts } from '../hooks/useNoteShortcuts'
import { useUnsavedChangesGuard } from '../hooks/useUnsavedChangesGuard'
import type { NoteSaveState } from '../components/NoteSaveStatus'

const TailwindAdvancedEditor = dynamic(() => import('@/components/novel-editor'), { ssr: false })

interface Note {
  id: number
  title: string
  content: string
  content_markdown: string
  is_draft: boolean
}

function EditorLoadingPlaceholder() {
  return (
    <div className="animate-pulse" role="status" aria-label="编辑器加载中">
      <div className="border-border/80 bg-muted/30 min-h-[500px] rounded-[24px] border" />
    </div>
  )
}

export default function NewNotePage() {
  const router = useRouter()
  const [isLoaded, setIsLoaded] = useState(false)
  const [title, setTitle] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isPrivate, setIsPrivate] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [saveState, setSaveState] = useState<NoteSaveState>('idle')
  const [wordCount, setWordCount] = useState(0)
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [tags, setTags] = useState<string[]>([])

  const markDirty = useCallback(() => {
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

  const handleCategoryChange = useCallback(
    (value: number | null) => {
      setCategoryId(value)
      markDirty()
    },
    [markDirty]
  )

  const handleTagsChange = useCallback(
    (value: string[]) => {
      setTags(value)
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

  useEffect(() => {
    window.localStorage.removeItem('novel-content')
    window.localStorage.removeItem('html-content')
    window.localStorage.removeItem('markdown')
    setIsLoaded(true)
  }, [])

  const getCurrentContent = () => {
    const content = window.localStorage.getItem('novel-content')
    const markdown = window.localStorage.getItem('markdown')
    return {
      content:
        content ||
        '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":""}]}]}',
      markdown: markdown ?? '',
    }
  }

  const handleTogglePrivacy = useCallback(() => {
    setIsPrivate(current => !current)
  }, [])

  const handleSave = useCallback(async (): Promise<boolean> => {
    if (!title.trim()) {
      toast.error('请输入笔记标题')
      return false
    }

    const { content, markdown } = getCurrentContent()

    try {
      setIsSaving(true)
      setSaveState('saving')

      const data = {
        title: title.trim(),
        content,
        content_markdown: markdown,
        is_draft: isPrivate,
        note_category_id: categoryId,
        tags,
      }

      const result = await apiRequest<Note | { note: Note }>('/notes', 'POST', data, {
        handleError: false,
      })
      const normalizedNote = normalizeNote<Note>(result)
      if (!normalizedNote) {
        throw new Error('创建笔记失败')
      }

      toast.success('笔记已创建')
      void mutate('/notes')
      if (tags.length) void mutate('/notes/tags')
      setIsDirty(false)
      setSaveState('saved')

      window.localStorage.removeItem('novel-content')
      window.localStorage.removeItem('html-content')
      window.localStorage.removeItem('markdown')

      // 创建成功后保持保存中状态直到跳转完成，避免重复点击创建多篇笔记
      router.replace(`/note/edit/${normalizedNote.id}`)
      return true
    } catch (error) {
      logger.error('保存笔记错误:', error)
      toast.error('保存失败')
      setSaveState('error')
      setIsSaving(false)
      return false
    }
  }, [title, router, isPrivate, categoryId, tags])

  // 离开前保存：失败时抛错，让底部导航保留确认弹窗
  const saveDraft = useCallback(async () => {
    if (!(await handleSave())) {
      throw new Error('保存失败')
    }
  }, [handleSave])

  useUnsavedChangesGuard(isDirty, saveDraft)

  useNoteShortcuts({
    title,
    isSaving,
    onSave: handleSave,
    onTogglePrivacy: handleTogglePrivacy,
  })

  return (
    <PageContainer maxWidth="5xl">
      <NoteSectionHeader title="新建笔记" className="sr-only" />
      <div className="mx-auto w-full max-w-screen-lg pt-3 sm:pt-5" data-note-editor-root>
        <NoteEditorToolbar
          title={title}
          isPrivate={isPrivate}
          isSaving={isSaving}
          onTitleChange={handleTitleChange}
          onSave={handleSave}
          onTogglePrivacy={handleTogglePrivacy}
          saveState={saveState}
          wordCount={wordCount}
          backHref="/note"
          backLabel="返回笔记列表"
        />

        <NoteMetaFields
          categoryId={categoryId}
          tags={tags}
          onCategoryChange={handleCategoryChange}
          onTagsChange={handleTagsChange}
        />

        {isLoaded ? (
          <TailwindAdvancedEditor
            showStatusBar={false}
            onContentChange={markDirty}
            onStatusChange={handleEditorStatusChange}
          />
        ) : (
          <EditorLoadingPlaceholder />
        )}
      </div>
    </PageContainer>
  )
}
