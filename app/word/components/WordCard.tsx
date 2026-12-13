'use client'

import { useEffect, useEffectEvent, useRef, useState, type TouchEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Bot, MoreHorizontal, Edit, CheckCircle, Volume2, Eye } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import type { Word } from '../types'
import { useWordStore } from '../stores/wordStore'
import { markWord, markWordAsSimple } from '../hooks/useWord'
import { WordAIDialog } from './WordAIDialog'
import { EditWordDialog } from './EditWordDialog'
import { toast } from 'sonner'
import { useWordPronunciation } from '../hooks/useWordPronunciation'
import { trackPendingMark } from '../utils/pendingMarks'
import { syllabify } from '../utils/syllables'

/** 横向滑动超过该距离（px）才判定为「记住了 / 记不住」 */
const SWIPE_THRESHOLD = 80

/** 后台保存标记结果；失败时提示并允许重试，不阻塞下一张卡片 */
function saveMark(word: Word, remembered: boolean) {
  void trackPendingMark(markWord(word.id, remembered)).catch(() => {
    toast.error(`「${word.content}」的学习记录保存失败`, {
      action: { label: '重试', onClick: () => saveMark(word, remembered) },
    })
  })
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
    !!target.closest('[role="dialog"],[role="menu"],[role="alertdialog"]')
  )
}

function isActivatableTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && !!target.closest('button,a,[role="button"]')
}

interface WordCardProps {
  word: Word
  autoPronounce?: boolean
  onResult: (remembered: boolean) => void
}

export function WordCard({ word, autoPronounce = true, onResult }: WordCardProps) {
  const { showTranslation, toggleTranslation } = useWordStore()
  const [isMarking, setIsMarking] = useState(false)
  const pending = useRef(false)
  const active = useRef(true)
  const [showAIDialog, setShowAIDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const { cancel, playBritishPronunciation, playAmericanPronunciation } = useWordPronunciation()
  // 点击单词切换音节分割；换词后自动恢复
  const [syllablesFor, setSyllablesFor] = useState<string | null>(null)
  const showSyllables = syllablesFor === word.content

  useEffect(() => {
    active.current = true
    const timer = autoPronounce
      ? setTimeout(() => {
          void playAmericanPronunciation(word.content, { suppressErrors: true })
        }, 200)
      : undefined
    return () => {
      active.current = false
      clearTimeout(timer)
      cancel()
    }
  }, [word.content, autoPronounce, playAmericanPronunciation, cancel])

  const handleMark = async (remembered: boolean, simple = false) => {
    if (pending.current) return
    pending.current = true
    if (!simple) {
      // 乐观更新：立即进入下一张卡，标记请求在后台完成
      if (remembered || word.is_review_word) saveMark(word, remembered)
      onResult(remembered)
      return
    }
    setIsMarking(true)
    try {
      await markWordAsSimple(word.id)
      toast.success('已设为简单词，后续不再背诵')
      if (active.current) onResult(remembered)
    } catch {
      toast.error('标记失败，请重试')
    } finally {
      pending.current = false
      if (active.current) setIsMarking(false)
    }
  }

  // 键盘操作：空格 / 回车查看释义，← / 1 记不住，→ / 2 记住了，P 朗读
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey)
      return
    if (isEditableTarget(event.target)) return
    switch (event.key) {
      case ' ':
      case 'Enter':
        if (showTranslation || isActivatableTarget(event.target)) return
        event.preventDefault()
        toggleTranslation()
        break
      case 'ArrowLeft':
      case '1':
      case 'ArrowRight':
      case '2':
        if (!showTranslation || isMarking) return
        event.preventDefault()
        void handleMark(event.key === 'ArrowRight' || event.key === '2')
        break
      case 'p':
      case 'P':
        void playAmericanPronunciation(word.content)
        break
    }
  })
  const dialogOpen = showAIDialog || showEditDialog

  useEffect(() => {
    if (dialogOpen) return
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dialogOpen])

  // 手势：释义展开后左滑「记不住」、右滑「记住了」
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const [dragX, setDragX] = useState(0)
  const canSwipe = showTranslation && !isMarking

  const handleTouchStart = (event: TouchEvent) => {
    if (!canSwipe || event.touches.length !== 1) return
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
  }
  const handleTouchMove = (event: TouchEvent) => {
    const start = touchStart.current
    if (!start) return
    const dx = event.touches[0].clientX - start.x
    const dy = event.touches[0].clientY - start.y
    // 以纵向为主的滑动交给页面滚动
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dragX) < 10) {
      touchStart.current = null
      setDragX(0)
      return
    }
    setDragX(dx)
  }
  const handleTouchEnd = () => {
    if (!touchStart.current) return
    touchStart.current = null
    const dx = dragX
    setDragX(0)
    if (Math.abs(dx) >= SWIPE_THRESHOLD) void handleMark(dx > 0)
  }
  const swipeHint =
    dragX >= SWIPE_THRESHOLD ? 'remember' : dragX <= -SWIPE_THRESHOLD ? 'forget' : null

  return (
    <>
      <article
        className={`bg-card rounded-2xl border transition-[border-color,transform] ${
          dragX === 0 ? 'duration-200' : 'duration-0'
        } ${
          swipeHint === 'remember'
            ? 'border-primary'
            : swipeHint === 'forget'
              ? 'border-destructive'
              : ''
        }`}
        style={
          dragX !== 0 ? { transform: `translateX(${dragX}px) rotate(${dragX / 40}deg)` } : undefined
        }
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <div className="space-y-6 p-5 sm:p-8">
          <div className="text-center">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                word.is_review_word
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'bg-primary/10 text-primary'
              }`}
            >
              {word.is_review_word ? '复习词' : '新词'}
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight break-words sm:text-4xl">
              <button
                type="button"
                onClick={() => setSyllablesFor(showSyllables ? null : word.content)}
                aria-pressed={showSyllables}
                title={showSyllables ? '点击恢复' : '点击按音节分割'}
                className="focus-visible:ring-ring cursor-pointer rounded-md break-words focus-visible:ring-2 focus-visible:outline-none"
              >
                {showSyllables ? syllabify(word.content) : word.content}
              </button>
            </h2>
            {word.phonetic_us && (
              <p className="text-muted-foreground mt-2 text-sm break-words">/{word.phonetic_us}/</p>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => void playBritishPronunciation(word.content)}
                aria-label="英式发音"
              >
                <Volume2 className="size-4" />
                英音
              </Button>
              <Button
                variant="outline"
                onClick={() => void playAmericanPronunciation(word.content)}
                aria-label="美式发音"
              >
                <Volume2 className="size-4" />
                美音
              </Button>
            </div>
            {!!word.education_levels?.length && (
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {word.education_levels.map(level => (
                  <span
                    key={level.id}
                    className="text-muted-foreground bg-muted rounded-md px-2 py-1 text-xs"
                  >
                    {level.name}
                  </span>
                ))}
              </div>
            )}
          </div>
          {showTranslation ? (
            <div className="space-y-5">
              <section>
                <h3 className="mb-2 text-xs font-medium text-muted-foreground">释义</h3>
                <p className="bg-muted/50 rounded-xl p-4 leading-relaxed break-words whitespace-pre-line">
                  {word.explanation || '暂无中文释义'}
                </p>
              </section>
              {!!word.example_sentences?.length && (
                <section className="space-y-3">
                  <h3 className="text-xs font-medium text-muted-foreground">例句</h3>
                  {word.example_sentences.slice(0, 2).map((example, index) => (
                    <div key={index} className="border-primary/30 border-l-2 pl-3">
                      <div className="flex items-start gap-2">
                        <p className="min-w-0 flex-1 text-sm leading-relaxed break-words">
                          {example.en}
                        </p>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="-mt-2 shrink-0"
                          onClick={() => void playAmericanPronunciation(example.en)}
                          aria-label={`朗读例句 ${index + 1}`}
                        >
                          <Volume2 className="size-4" />
                        </Button>
                      </div>
                      <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                        {example.zh}
                      </p>
                    </div>
                  ))}
                </section>
              )}
              <div className="flex items-center justify-between gap-2 border-t pt-3">
                <Button variant="ghost" onClick={() => setShowAIDialog(true)} aria-label="AI 学习">
                  <Bot className="size-4" />
                  AI 解答
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="更多操作">
                      <MoreHorizontal className="size-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => void handleMark(true, true)}
                      disabled={isMarking}
                    >
                      <CheckCircle className="mr-2 size-4" />
                      设为简单词
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShowEditDialog(true)} disabled={isMarking}>
                      <Edit className="mr-2 size-4" />
                      编辑单词
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={toggleTranslation}
              className="hover:bg-muted/40 focus-visible:ring-ring text-muted-foreground w-full rounded-xl border border-dashed px-4 py-8 text-center text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              先回想一下，这个单词是什么意思？
              <span className="mt-1 block text-xs opacity-80">轻触此处查看释义</span>
            </button>
          )}
        </div>
        <div className="bg-card sticky bottom-0 z-10 rounded-b-2xl border-t p-4 sm:px-8">
          {showTranslation ? (
            <div className="grid grid-cols-2 gap-3">
              <Button
                size="lg"
                variant="outline"
                disabled={isMarking}
                aria-keyshortcuts="ArrowLeft 1"
                onClick={() => void handleMark(false)}
              >
                记不住
                <Kbd>←</Kbd>
              </Button>
              <Button
                size="lg"
                disabled={isMarking}
                aria-keyshortcuts="ArrowRight 2"
                onClick={() => void handleMark(true)}
              >
                {isMarking ? '保存中…' : '记住了'}
                <Kbd>→</Kbd>
              </Button>
            </div>
          ) : (
            <Button
              size="lg"
              className="w-full"
              aria-keyshortcuts="Space Enter"
              onClick={toggleTranslation}
            >
              <Eye className="size-4" />
              查看释义
              <Kbd>空格</Kbd>
            </Button>
          )}
          <p className="text-muted-foreground mt-2 hidden text-center text-xs pointer-coarse:block">
            {showTranslation ? '左滑记不住 · 右滑记住了' : '想一想再看释义，答案更容易记住'}
          </p>
          <p className="text-muted-foreground mt-2 hidden text-center text-xs pointer-fine:block">
            按 P 朗读单词
          </p>
        </div>
      </article>
      <WordAIDialog word={word} open={showAIDialog} onOpenChange={setShowAIDialog} />
      <EditWordDialog word={word} open={showEditDialog} onOpenChange={setShowEditDialog} />
    </>
  )
}

/** 快捷键提示，仅在有精确指针（桌面）时显示 */
function Kbd({ children }: { children: string }) {
  return (
    <kbd
      aria-hidden="true"
      className="ml-1 hidden rounded border border-current/30 px-1.5 font-sans text-[10px] leading-4 opacity-70 pointer-fine:inline-block"
    >
      {children}
    </kbd>
  )
}
