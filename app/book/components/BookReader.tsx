'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { ReaderToolbar } from '@/app/book/components/ReaderToolbar'
import { ReaderSettingsPanel } from '@/app/book/components/ReaderSettingsPanel'
import { BookMarksPanel, type BookMarkListItem } from '@/app/book/components/BookMarksPanel'
import {
  type BookJumpTarget,
  findNearestPairIndex,
  findScrollingAncestor,
  getReadingPosition,
  getSavedReadingPosition,
  restoreReadingPosition,
  scheduleBookJump,
  useScrollProgress,
  useScrollSaver,
} from '@/app/book/utils/scroll'
import { ChapterEndNav } from '@/app/book/components/ChapterEndNav'
import {
  hasActiveTextSelection,
  shouldToggleReaderChrome,
  useChapterKeyboardNav,
} from '@/app/book/hooks/useReaderShortcuts'
import { cn } from '@/lib/helpers'
import { recordReadingProgress } from '@/app/book/utils/readingHistory'
import { TextSelectionToolbar } from '@/app/book/components/TextSelectionToolbar'
import { BookAiChatPanel } from '@/app/book/components/BookAiChatPanel'
import { useBookTextSelectionActions } from '@/app/book/hooks/useBookTextSelectionActions'
import { useAiDialogStore } from '@/stores/aiDialogStore'
import useAuthStore from '@/stores/authStore'
import { canUseAi } from '@/lib/ai/access'
import { useBookNarration, type BookNarrationMode } from '@/app/book/hooks/useBookNarration'
import {
  buildAiNarrationPairUrl,
  getAiNarrationPairUrl,
  hasAiNarrationAudio,
  type AiNarrationVoiceId,
} from '@/app/book/utils/aiNarration'
import { useAiNarrationManifest } from '@/app/book/hooks/useAiNarrationManifest'
import { useNarrationEngine } from '@/app/book/utils/narrationEngine'
import { useNarrationVoice } from '@/app/book/utils/narrationVoice'
import type { BookReaderConfig } from '@/app/book/types'
import type { BaseReaderSettings, ReaderPageWidth } from '@/app/book/types/reader'
import {
  getBookFontFamily,
  getBookThemeStyle,
  resolveBookTheme,
  useSystemColorScheme,
} from '@/app/book/utils/theme'

const PAGE_WIDTH_CLASS: Record<ReaderPageWidth, string> = {
  narrow: 'max-w-2xl',
  medium: 'max-w-3xl',
  wide: 'max-w-5xl',
}

interface BookReaderProps<
  ChapterId extends string | number,
  Settings extends BaseReaderSettings,
  BookMarkType extends BookMarkListItem,
> {
  config: BookReaderConfig<ChapterId, Settings, BookMarkType>
}

export function BookReader<
  ChapterId extends string | number,
  Settings extends BaseReaderSettings,
  BookMarkType extends BookMarkListItem,
>({ config }: BookReaderProps<ChapterId, Settings, BookMarkType>) {
  const { settings, patchSettings, hydrated } = config.useSettings()
  const { marks, addPositionBookmark, addCollection, removeMark } = config.useBookMarks()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [panel, setPanel] = useState<'bookmarks' | 'collections' | 'settings' | null>(null)
  const [jumpRequest, setJumpRequest] = useState(0)
  const [narrationMode, setNarrationMode] = useState<BookNarrationMode>('original')
  const { engine: narrationEngine, setEngine: setNarrationEngine } = useNarrationEngine()
  const { voice: narrationVoice, setVoice: setNarrationVoice } = useNarrationVoice()
  const [aiPanelOpen, setAiPanelOpen] = useState(false)
  const [aiSeedPrompt, setAiSeedPrompt] = useState<string | null>(null)

  const aiUser = useAuthStore(state => state.user)
  const canAskAi = canUseAi(aiUser)
  const requestOpenAiDialog = useAiDialogStore(state => state.requestOpen)

  const [chromeHidden, setChromeHidden] = useState(false)

  const contentRef = useRef<HTMLDivElement>(null)
  const pendingJumpRef = useRef<BookJumpTarget | null>(null)
  /** Chapter whose saved position should be restored once its content renders. */
  const pendingRestoreRef = useRef<{ chapterId: ChapterId } | null>(null)
  const selectionOnPointerDownRef = useRef(false)

  const {
    loadChapter: loadChapterFromConfig,
    currentChapterId,
    chapters,
    chapterGroups,
    onChapterIdChange,
    onPrevChapter,
    onNextChapter,
    hasPrevChapter,
    hasNextChapter,
    hasNarration,
    narrationChapter,
    hasTextSelection,
    hasPairDisplayMode,
    hasContentMode,
    hasDualFonts,
    narrationOriginalOnly,
    chapterSelectPlaceholder,
    bookTitle,
    renderContent,
    scrollStorageKey,
    aiNarration,
    bookId,
  } = config

  // Re-render when OS color scheme changes while theme is `auto`
  const systemScheme = useSystemColorScheme()
  const themeStyle = getBookThemeStyle(settings.theme)
  const resolvedTheme = resolveBookTheme(settings.theme, systemScheme)
  const aiManifest = useAiNarrationManifest(
    aiNarration?.bookId,
    aiNarration ? String(aiNarration.chapterId) : undefined,
    narrationVoice
  )

  const resolveAiAudioUrl = useCallback(
    (pairIndex: number) => {
      if (!aiNarration) return null
      if (aiManifest.available) {
        if (aiManifest.pairSet.size > 0 && !aiManifest.pairSet.has(pairIndex)) return null
        return buildAiNarrationPairUrl(
          aiNarration.bookId,
          String(aiNarration.chapterId),
          pairIndex,
          narrationVoice
        )
      }
      return getAiNarrationPairUrl(
        aiNarration.bookId,
        String(aiNarration.chapterId),
        pairIndex,
        narrationVoice
      )
    },
    [aiManifest.available, aiManifest.pairSet, aiNarration, narrationVoice]
  )

  const narration = useBookNarration({
    chapter: narrationChapter ?? null,
    narrationMode,
    contentRef,
    engine: narrationEngine,
    resolveAiAudioUrl,
  })

  const aiChapterReady = Boolean(
    aiNarration &&
    (aiManifest.available ||
      hasAiNarrationAudio(aiNarration.bookId, String(aiNarration.chapterId), narrationVoice))
  )

  useScrollSaver(contentRef, scrollStorageKey ?? 'book-reader', currentChapterId, !loading)
  const chapterProgress = useScrollProgress(contentRef, loading)

  const loadChapter = useCallback(
    async (chapterId: ChapterId) => {
      setLoading(true)
      setError(null)
      try {
        await loadChapterFromConfig(chapterId)
        // 跨章跳书签时由 scheduleBookJump 负责定位，避免先恢复旧 scroll 再跳
        pendingRestoreRef.current = pendingJumpRef.current ? null : { chapterId }
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : '加载失败')
      } finally {
        setLoading(false)
      }
    },
    [loadChapterFromConfig]
  )

  useEffect(() => {
    if (!hydrated) return
    void loadChapter(currentChapterId)
  }, [hydrated, currentChapterId, loadChapter])

  useEffect(() => {
    const pending = pendingRestoreRef.current
    if (!pending || loading) return

    const container = contentRef.current
    if (!container) return
    // 在完成时才清除，StrictMode 重跑 effect 时取消的恢复还能再执行一次
    const done = () => {
      if (pendingRestoreRef.current === pending) pendingRestoreRef.current = null
    }
    const saved = scrollStorageKey
      ? getSavedReadingPosition(scrollStorageKey, pending.chapterId)
      : null
    if (saved) return restoreReadingPosition(container, saved, done)

    const scrollEl = findScrollingAncestor(container)
    if (scrollEl) scrollEl.scrollTop = 0
    done()
  }, [loading, scrollStorageKey])

  useEffect(() => {
    const pending = pendingJumpRef.current
    if (!pending || loading) return

    const container = contentRef.current
    if (!container) return

    return scheduleBookJump(container, pending, () => {
      if (pendingJumpRef.current === pending) {
        pendingJumpRef.current = null
      }
    })
  }, [loading, jumpRequest])

  const handleChapterChange = useCallback(
    (chapterId: string) => {
      const resolvedId = chapters.find(c => String(c.id) === chapterId)?.id
      if (resolvedId !== undefined) {
        narration.stop()
        onChapterIdChange(resolvedId)
      }
    },
    [chapters, narration, onChapterIdChange]
  )

  const getChapterContext = useCallback(() => {
    const position = getReadingPosition(contentRef.current, findNearestPairIndex)
    const chapter = chapters.find(c => c.id === currentChapterId)

    return {
      chapterId: currentChapterId,
      chapterTitle: chapter?.title ?? '',
      scrollTop: position.scrollTop,
      pairIndex: position.pairIndex ?? null,
    }
  }, [chapters, currentChapterId])

  const handleOpenAiPanel = useCallback(
    (prompt: string) => {
      if (!canAskAi) return
      setAiSeedPrompt(prompt)
      setAiPanelOpen(true)
    },
    [canAskAi]
  )

  const { handleSelectionBookmark, handleAddCollection, handleAskAi, handlePlaySelection } =
    useBookTextSelectionActions({
      bookTitle,
      getContext: getChapterContext,
      addPositionBookmark,
      addCollection,
      onPlaySelection: selection => {
        if (!narration.start(selection.pairIndex ?? 0)) {
          toast.error(
            narrationEngine === 'ai'
              ? '本章还没有该音色的 AI 朗读，请改用系统 TTS 或换一个音色'
              : '当前浏览器不支持听书，或章节还没有加载完成'
          )
        }
      },
      onAskAi: handleOpenAiPanel,
    })

  const handleStartNarration = useCallback(() => {
    const startPairIndex = getChapterContext().pairIndex ?? 0
    if (!narration.start(startPairIndex)) {
      toast.error(
        narrationEngine === 'ai'
          ? '本章还没有该音色的 AI 朗读，请改用系统 TTS 或换一个音色'
          : '当前浏览器不支持听书，或章节还没有加载完成'
      )
    }
  }, [getChapterContext, narration, narrationEngine])

  const handleNarrationEngineChange = useCallback(
    (engine: typeof narrationEngine) => {
      if (engine === narrationEngine) return
      narration.stop()
      setNarrationEngine(engine)
    },
    [narration, narrationEngine, setNarrationEngine]
  )

  const handleNarrationVoiceChange = useCallback(
    (voice: AiNarrationVoiceId) => {
      if (voice === narrationVoice) return
      narration.stop()
      setNarrationVoice(voice)
    },
    [narration, narrationVoice, setNarrationVoice]
  )

  const handleAddCurrentBookmark = useCallback(() => {
    const context = getChapterContext()
    const result = addPositionBookmark({
      chapterId: context.chapterId,
      chapterTitle: context.chapterTitle,
      scrollTop: context.scrollTop,
      pairIndex: context.pairIndex,
    })
    toast[result.created ? 'success' : 'info'](result.created ? '已添加书签' : '该位置已有书签')
  }, [addPositionBookmark, getChapterContext])

  const handleJumpToMark = useCallback(
    (mark: { chapterId: string | number; scrollTop: number; pairIndex?: number | null }) => {
      const resolvedChapterId =
        chapters.find(c => String(c.id) === String(mark.chapterId))?.id ??
        (mark.chapterId as ChapterId)

      narration.stop()
      pendingJumpRef.current = {
        chapterId: resolvedChapterId,
        scrollTop: mark.scrollTop,
        pairIndex: mark.pairIndex ?? null,
      }

      if (String(resolvedChapterId) !== String(currentChapterId)) {
        onChapterIdChange(resolvedChapterId)
        return
      }

      setJumpRequest(value => value + 1)
    },
    [chapters, currentChapterId, onChapterIdChange, narration]
  )

  const goPrevChapter = useMemo(
    () =>
      onPrevChapter && hasPrevChapter
        ? () => {
            narration.stop()
            onPrevChapter()
          }
        : undefined,
    [hasPrevChapter, narration, onPrevChapter]
  )

  const goNextChapter = useMemo(
    () =>
      onNextChapter && hasNextChapter
        ? () => {
            narration.stop()
            onNextChapter()
          }
        : undefined,
    [hasNextChapter, narration, onNextChapter]
  )

  useChapterKeyboardNav(goPrevChapter, goNextChapter)

  const currentChapterIndex = chapters.findIndex(c => String(c.id) === String(currentChapterId))
  const prevChapterTitle = chapters[currentChapterIndex - 1]?.title
  const nextChapterTitle = chapters[currentChapterIndex + 1]?.title
  const currentChapterTitle = chapters[currentChapterIndex]?.title ?? ''

  useEffect(() => {
    if (!bookId || loading || error || currentChapterIndex < 0) return
    // 滚动时进度频繁变化，停下来再写，避免每帧写 localStorage
    const timer = setTimeout(() => {
      recordReadingProgress({
        bookId,
        chapterId: String(currentChapterId),
        chapterTitle: currentChapterTitle,
        chapterIndex: currentChapterIndex,
        chapterCount: chapters.length,
        chapterProgress,
      })
    }, 400)
    return () => clearTimeout(timer)
  }, [
    bookId,
    chapterProgress,
    chapters.length,
    currentChapterId,
    currentChapterIndex,
    currentChapterTitle,
    error,
    loading,
  ])

  // 听书时保留迷你播放条，不进入沉浸模式
  const toolbarHidden = chromeHidden && narration.status === 'idle'

  const chapterOrder = useMemo(() => chapters.map(c => String(c.id)), [chapters])

  const positionBookmarks = marks.filter(mark => mark.kind === 'position')
  const collections = marks.filter(mark => mark.kind === 'collection')

  if (error && chapters.length === 0) {
    return (
      <div className="text-destructive flex h-full items-center justify-center p-6 text-sm">
        {error}
      </div>
    )
  }

  return (
    <div
      className="relative flex h-full min-h-0 flex-col overflow-hidden"
      style={themeStyle}
      data-reader-theme={resolvedTheme}
    >
      {error ? (
        <div className="text-destructive border-destructive/20 bg-destructive/5 shrink-0 border-b px-4 py-2 text-sm">
          {error}
        </div>
      ) : null}
      {chapters.length > 0 && !loading ? (
        <div
          aria-hidden
          data-reader-progress
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5"
        >
          <div
            className="h-full origin-left bg-current opacity-30 transition-transform duration-150"
            style={{ transform: `scaleX(${chapterProgress})` }}
          />
        </div>
      ) : null}
      {chapters.length > 0 && (
        <ReaderToolbar
          chapters={chapters.map(c => ({
            id: String(c.id),
            title: c.title,
          }))}
          chapterGroups={chapterGroups?.map(group => ({
            label: group.label,
            chapters: group.chapters.map(c => ({
              id: String(c.id),
              title: c.title,
            })),
          }))}
          currentChapterId={String(currentChapterId)}
          settings={{ theme: resolvedTheme }}
          bookmarkCount={positionBookmarks.length}
          collectionCount={collections.length}
          onChapterChange={handleChapterChange}
          onOpenBookmarks={() => setPanel('bookmarks')}
          onOpenCollections={() => setPanel('collections')}
          onOpenSettings={() => setPanel('settings')}
          narrationStatus={narration.status}
          narrationMode={narrationMode}
          onNarrationModeChange={setNarrationMode}
          onStartNarration={handleStartNarration}
          onPauseNarration={narration.pause}
          onResumeNarration={narration.resume}
          onStopNarration={narration.stop}
          narrationPairIndex={narration.activePairIndex}
          narrationPairCount={narrationChapter?.pairs.length ?? 0}
          narrationPreview={narration.activeText}
          narrationRate={narration.rate}
          onNarrationRateChange={narration.setRate}
          onNarrationSeek={index => {
            narration.start(index)
          }}
          narrationEngine={narrationEngine}
          onNarrationEngineChange={handleNarrationEngineChange}
          narrationVoice={narrationVoice}
          onNarrationVoiceChange={handleNarrationVoiceChange}
          narrationUnavailableReason={
            loading || !narrationChapter
              ? '章节正在加载，请稍候'
              : !narrationChapter.pairs.length
                ? '当前章节没有可朗读的内容'
                : narrationEngine === 'ai'
                  ? aiManifest.isLoading && !aiChapterReady
                    ? '正在检查 AI 朗读音频'
                    : aiChapterReady
                      ? undefined
                      : '本章还没有该音色的 AI 朗读，请改用系统 TTS 或换一个音色'
                  : narration.supported
                    ? undefined
                    : '当前浏览器不支持语音朗读'
          }
          hideNarration={!hasNarration}
          narrationOriginalOnly={narrationOriginalOnly}
          onPrevChapter={goPrevChapter}
          onNextChapter={goNextChapter}
          hasPrevChapter={hasPrevChapter}
          hasNextChapter={hasNextChapter}
          chapterSelectPlaceholder={chapterSelectPlaceholder}
          hidden={toolbarHidden}
          chapterProgress={loading ? undefined : chapterProgress}
        />
      )}

      <ReaderSettingsPanel
        open={panel === 'settings'}
        onOpenChange={open => setPanel(open ? 'settings' : null)}
        settings={settings}
        onPatchSettings={patch => patchSettings(patch as Partial<Settings>)}
        hasPairDisplayMode={hasPairDisplayMode}
        hasContentMode={hasContentMode}
        hasDualFonts={hasDualFonts}
      />

      <BookMarksPanel
        kind="position"
        open={panel === 'bookmarks'}
        onOpenChange={open => setPanel(open ? 'bookmarks' : null)}
        theme={resolvedTheme}
        marks={marks}
        chapterOrder={chapterOrder}
        currentChapterId={String(currentChapterId)}
        onJump={handleJumpToMark}
        onRemove={removeMark}
        onAddCurrent={handleAddCurrentBookmark}
      />

      <BookMarksPanel
        kind="collection"
        open={panel === 'collections'}
        onOpenChange={open => setPanel(open ? 'collections' : null)}
        theme={resolvedTheme}
        marks={marks}
        chapterOrder={chapterOrder}
        currentChapterId={String(currentChapterId)}
        onJump={handleJumpToMark}
        onRemove={removeMark}
      />

      <div
        ref={contentRef}
        data-scroll-container
        data-reader-content
        onPointerDown={() => {
          selectionOnPointerDownRef.current = hasActiveTextSelection()
        }}
        onClick={event => {
          if (shouldToggleReaderChrome(event.target, selectionOnPointerDownRef.current)) {
            setChromeHidden(hidden => !hidden)
          }
        }}
        className={cn(
          'min-h-0 flex-1 overflow-y-auto overscroll-contain transition-[padding] duration-200',
          toolbarHidden
            ? 'pb-[calc(4rem+env(safe-area-inset-bottom,0px))]'
            : 'pb-[calc(9rem+env(safe-area-inset-bottom,0px))]'
        )}
      >
        <article
          data-page-width={settings.pageWidth ?? 'medium'}
          className={cn(
            'mx-auto px-5 py-6 [font-kerning:normal] [text-rendering:optimizeLegibility] sm:px-8 sm:py-10',
            PAGE_WIDTH_CLASS[settings.pageWidth ?? 'medium']
          )}
          style={{
            ['--reader-paragraph-gap' as string]: `${settings.paragraphSpacing ?? 0.9}em`,
            fontSize: `${settings.fontSize}px`,
            lineHeight: settings.lineHeight,
            fontFamily: getBookFontFamily(settings.originalFontFamily ?? 'yahei'),
            color: themeStyle?.color,
          }}
        >
          {renderContent({
            contentRef,
            settings,
            themeColor: themeStyle?.color,
            activePairIndex: narration.activePairIndex,
            activeHighlight: narration.activeHighlight,
          })}
        </article>

        {!loading && !error && chapters.length > 0 ? (
          <ChapterEndNav
            prevTitle={prevChapterTitle}
            nextTitle={nextChapterTitle}
            onPrev={goPrevChapter}
            onNext={goNextChapter}
          />
        ) : null}

        {hasTextSelection ? (
          <TextSelectionToolbar
            containerRef={contentRef}
            onAddBookmark={handleSelectionBookmark}
            onAddCollection={handleAddCollection}
            onAskAi={handleAskAi}
            onPlaySelection={hasNarration ? handlePlaySelection : undefined}
            showNarration={hasNarration}
            showAi={canAskAi}
            theme={resolvedTheme}
          />
        ) : null}
      </div>

      {canAskAi ? (
        <BookAiChatPanel
          open={aiPanelOpen}
          theme={resolvedTheme}
          seedPrompt={aiSeedPrompt}
          onClose={() => setAiPanelOpen(false)}
          onExpand={pendingPrompt => {
            setAiPanelOpen(false)
            requestOpenAiDialog(pendingPrompt)
          }}
        />
      ) : null}
    </div>
  )
}
