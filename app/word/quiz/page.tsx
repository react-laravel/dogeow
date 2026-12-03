'use client'

import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Brain, CircleHelp, Gauge, RefreshCcw } from 'lucide-react'
import { toast } from 'sonner'

import { PageContainer } from '@/components/layout'
import { WordPageHeader } from '../components/WordPageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { get, post } from '@/lib/api'

import type { Book, Word } from '../types'
import {
  buildQuizQuestion,
  estimateVocabularySize,
  getQuizEligibleWords,
  type EligibleQuizWord,
  type WordQuizQuestion,
} from '../utils/quiz'

type BookWordsResponse = {
  data: Word[]
  meta?: {
    current_page: number
    last_page: number
    total: number
  }
}

type QuizEstimateAnswer = {
  word_id: number
  correct: boolean
}

type QuizEstimateResponse = {
  estimated_vocabulary_size?: number
  accuracy?: number
  confidence?: 'low' | 'medium' | 'high'
  tested_count?: number
  correct_count?: number
}

function parseBooksResponse(response: unknown): Book[] {
  if (Array.isArray(response)) {
    return response as Book[]
  }

  if (response && typeof response === 'object' && 'data' in response) {
    const data = (response as { data?: unknown }).data
    if (Array.isArray(data)) {
      return data as Book[]
    }
  }

  return []
}

function parseBookWordsResponse(response: unknown): BookWordsResponse {
  if (response && typeof response === 'object' && 'data' in response) {
    const data = (response as { data?: unknown }).data
    const meta = (response as { meta?: BookWordsResponse['meta'] }).meta

    if (Array.isArray(data)) {
      return { data: data as Word[], meta }
    }
  }

  return { data: [], meta: undefined }
}

const QUIZ_FETCH_PER_PAGE = 200
const QUIZ_RECENT_SIZE = 20
const UNKNOWN_SUBMISSION_ID = '__unknown__'
/** Budget for loading the first page of every book before the first question. */
const QUIZ_LOAD_TIMEOUT_MS = 20_000
const QUIZ_BACKGROUND_CONCURRENCY = 3

function getOptionClasses(submitted: boolean, isSelected: boolean, isCorrect: boolean): string {
  if (!submitted) {
    return isSelected
      ? 'border-primary bg-primary/10 text-foreground'
      : 'border-border hover:border-primary/40 hover:bg-accent/40'
  }

  if (isCorrect) {
    return 'border-green-500 bg-green-500/10 text-green-700 dark:text-green-300'
  }

  if (isSelected) {
    return 'border-destructive bg-destructive/10 text-destructive'
  }

  return 'border-border opacity-60'
}

type QuizPageRequest = { bookId: number; page: number }

type InitialQuizCorpus = {
  words: Word[]
  /** 系统词库总词数（来自分页 meta），用于本地估算词汇量 */
  total: number
  remaining: QuizPageRequest[]
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError')
  }
}

async function fetchQuizPage({ bookId, page }: QuizPageRequest): Promise<BookWordsResponse> {
  const response = await get<unknown>(
    `/word/books/${bookId}/words?page=${page}&per_page=${QUIZ_FETCH_PER_PAGE}&filter=all`
  )
  return parseBookWordsResponse(response)
}

/** 并行拉取每本词书的第一页即可出题，其余分页在后台继续加载 */
async function fetchInitialQuizCorpus(signal?: AbortSignal): Promise<InitialQuizCorpus> {
  const booksResponse = await get<unknown>('/word/books')
  throwIfAborted(signal)

  const books = parseBooksResponse(booksResponse)
  const firstPages = await Promise.all(
    books.map(book => fetchQuizPage({ bookId: book.id, page: 1 }))
  )
  throwIfAborted(signal)

  const remaining: QuizPageRequest[] = []
  let total = 0
  firstPages.forEach((response, index) => {
    total += response.meta?.total ?? response.data.length
    for (let page = 2; page <= (response.meta?.last_page ?? 1); page += 1) {
      remaining.push({ bookId: books[index].id, page })
    }
  })

  return { words: firstPages.flatMap(response => response.data), total, remaining }
}

async function fetchRemainingQuizWords(
  requests: QuizPageRequest[],
  signal: AbortSignal,
  onBatch: (words: Word[]) => void
): Promise<void> {
  const queue = [...requests]
  const worker = async () => {
    while (queue.length > 0 && !signal.aborted) {
      const request = queue.shift()
      if (!request) return
      try {
        const response = await fetchQuizPage(request)
        if (!signal.aborted) onBatch(response.data)
      } catch {
        // 后台补充词库失败不影响已开始的测验
      }
    }
  }
  await Promise.all(Array.from({ length: QUIZ_BACKGROUND_CONCURRENCY }, worker))
}

function withTimeout<T>(promise: Promise<T>, ms: number, signal: AbortController): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.abort()
      reject(new Error('加载测验超时，请检查网络后重试'))
    }, ms)

    promise
      .then(value => {
        clearTimeout(timer)
        resolve(value)
      })
      .catch(error => {
        clearTimeout(timer)
        reject(error)
      })
  })
}

export default function WordQuizPage() {
  const [quizWords, setQuizWords] = useState<EligibleQuizWord[]>([])
  const [currentQuestion, setCurrentQuestion] = useState<WordQuizQuestion | null>(null)
  const [isQuizLoading, setIsQuizLoading] = useState(true)
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null)
  const [submittedOptionId, setSubmittedOptionId] = useState<string | null>(null)
  const [answeredCount, setAnsweredCount] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [recentWordIds, setRecentWordIds] = useState<number[]>([])
  const [submittedAnswers, setSubmittedAnswers] = useState<QuizEstimateAnswer[]>([])
  const [vocabularyEstimate, setVocabularyEstimate] = useState(0)
  const [corpusSize, setCorpusSize] = useState(0)

  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / Math.max(1, answeredCount)) * 100) : 0
  const applyNextQuestion = useCallback((words: EligibleQuizWord[], recentIds: number[] = []) => {
    const nextQuestion = buildQuizQuestion(words, recentIds)
    setCurrentQuestion(nextQuestion)
    setSelectedOptionId(null)
    setSubmittedOptionId(null)
    return nextQuestion
  }, [])

  const loadAbortRef = useRef<AbortController | null>(null)

  const loadQuiz = useCallback(async () => {
    loadAbortRef.current?.abort()
    const abortController = new AbortController()
    loadAbortRef.current = abortController

    setIsQuizLoading(true)
    setLoadError(null)
    setAnsweredCount(0)
    setCorrectCount(0)
    setRecentWordIds([])
    setSubmittedAnswers([])
    setVocabularyEstimate(0)
    setCurrentQuestion(null)

    try {
      const corpus = await withTimeout(
        fetchInitialQuizCorpus(abortController.signal),
        QUIZ_LOAD_TIMEOUT_MS,
        abortController
      )
      const collectedWords = [...corpus.words]
      const words = getQuizEligibleWords(collectedWords)
      setQuizWords(words)
      setCorpusSize(corpus.total)

      if (words.length < 4) {
        setCurrentQuestion(null)
        setLoadError('系统内可用于测验的单词不足，请先补充更多带释义的单词。')
        return
      }

      const nextQuestion = buildQuizQuestion(words, [])

      if (!nextQuestion) {
        setCurrentQuestion(null)
        setLoadError('当前无法生成有效题目，请稍后重试。')
        return
      }

      setCurrentQuestion(nextQuestion)

      // 后台补全词库，让后续题目覆盖更多单词
      void fetchRemainingQuizWords(corpus.remaining, abortController.signal, batch => {
        collectedWords.push(...batch)
        setQuizWords(getQuizEligibleWords(collectedWords))
      })
    } catch (error) {
      if (abortController !== loadAbortRef.current) return
      if (error instanceof DOMException && error.name === 'AbortError') {
        setQuizWords([])
        setCurrentQuestion(null)
        setLoadError('加载测验超时，请检查网络后重试')
        return
      }

      setQuizWords([])
      setCurrentQuestion(null)
      setLoadError(error instanceof Error ? error.message : '加载测验失败')
    } finally {
      if (abortController === loadAbortRef.current) setIsQuizLoading(false)
    }
  }, [])

  useEffect(() => () => loadAbortRef.current?.abort(), [])

  useEffect(() => {
    void loadQuiz()
  }, [loadQuiz])

  const submitAnswer = async (selectedAnswerId: string | null) => {
    if (!currentQuestion || submittedOptionId || isSubmittingAnswer) {
      return
    }

    const selectedOption = currentQuestion.options.find(option => option.id === selectedAnswerId)
    const isCorrect = !!selectedOption?.isCorrect
    const nextAnswers = [
      ...submittedAnswers,
      { word_id: currentQuestion.wordId, correct: isCorrect },
    ]

    setIsSubmittingAnswer(true)
    setSubmittedOptionId(selectedAnswerId ?? UNKNOWN_SUBMISSION_ID)

    try {
      const estimateResponse = await post<QuizEstimateResponse>('/word/quiz/estimate', {
        answers: nextAnswers,
      })

      setSubmittedAnswers(nextAnswers)
      setAnsweredCount(estimateResponse.tested_count ?? nextAnswers.length)
      setCorrectCount(
        estimateResponse.correct_count ?? nextAnswers.filter(answer => answer.correct).length
      )

      if (typeof estimateResponse.estimated_vocabulary_size === 'number') {
        setVocabularyEstimate(estimateResponse.estimated_vocabulary_size)
      } else {
        setVocabularyEstimate(
          estimateVocabularySize(
            estimateResponse.correct_count ?? nextAnswers.filter(answer => answer.correct).length,
            estimateResponse.tested_count ?? nextAnswers.length,
            Math.max(corpusSize, quizWords.length)
          )
        )
      }
    } catch (error) {
      setSubmittedOptionId(null)
      toast.error(error instanceof Error ? error.message : '估算词汇量失败')
    } finally {
      setIsSubmittingAnswer(false)
    }
  }

  const handleSubmit = async () => {
    await submitAnswer(selectedOptionId)
  }

  const handleUnknown = async () => {
    await submitAnswer(null)
  }

  const handleNext = () => {
    if (!currentQuestion || !submittedOptionId) {
      return
    }

    const nextRecentWordIds = [...recentWordIds, currentQuestion.wordId].slice(-QUIZ_RECENT_SIZE)
    setRecentWordIds(nextRecentWordIds)
    applyNextQuestion(quizWords, nextRecentWordIds)
  }

  // 键盘操作：1-4 / A-D 选择选项，回车提交或进入下一题
  const handleQuizKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!currentQuestion || isSubmittingAnswer) return
    if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey)
      return
    const target = event.target
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
    )
      return

    if (event.key === 'Enter') {
      if (target instanceof HTMLElement && target.closest('button,a')) return
      event.preventDefault()
      if (submittedOptionId) handleNext()
      else void submitAnswer(selectedOptionId)
      return
    }

    if (submittedOptionId) return
    const key = event.key.toLowerCase()
    const index = /^[1-9]$/.test(key) ? Number(key) - 1 : 'abcdefghi'.indexOf(key)
    const option = index >= 0 ? currentQuestion.options[index] : undefined
    if (option) {
      event.preventDefault()
      setSelectedOptionId(option.id)
    }
  })

  useEffect(() => {
    window.addEventListener('keydown', handleQuizKeyDown)
    return () => window.removeEventListener('keydown', handleQuizKeyDown)
  }, [])

  if (isQuizLoading) {
    return (
      <PageContainer className="flex min-h-[60vh] flex-col items-center justify-center gap-3 pb-8">
        <LoadingSpinner />
        <p className="text-muted-foreground text-sm">正在加载词库，请稍候…</p>
        <p className="text-muted-foreground text-xs">若长时间无响应将自动提示重试</p>
      </PageContainer>
    )
  }

  if (loadError && !currentQuestion) {
    return (
      <PageContainer maxWidth="md" className="pb-8">
        <Card className="min-w-0 gap-0 rounded-2xl py-0 shadow-none">
          <CardContent className="space-y-4 p-6 text-center">
            <CircleHelp className="text-muted-foreground mx-auto h-12 w-12" />
            <div>
              <h2 className="mb-1 text-lg font-semibold">暂时无法开始测验</h2>
              <p className="text-muted-foreground text-sm">{loadError}</p>
            </div>
            <div className="flex justify-center gap-2">
              <Button onClick={() => void loadQuiz()} variant="outline">
                重试
              </Button>
              <Link href="/word">
                <Button>返回首页</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    )
  }

  if (!currentQuestion) {
    return (
      <PageContainer maxWidth="md" className="pb-8">
        <Card className="min-w-0 gap-0 rounded-2xl py-0 shadow-none">
          <CardContent className="space-y-4 p-6 text-center">
            <CircleHelp className="text-muted-foreground mx-auto h-12 w-12" />
            <div>
              <h2 className="mb-1 text-lg font-semibold">暂时无法开始测验</h2>
              <p className="text-muted-foreground text-sm">当前没有可用题目，请稍后重试。</p>
            </div>
            <div className="flex justify-center gap-2">
              <Button onClick={() => void loadQuiz()} variant="outline">
                重试
              </Button>
              <Link href="/word">
                <Button>返回首页</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    )
  }

  const primaryButtonLabel = submittedOptionId ? '下一题' : selectedOptionId ? '提交答案' : '不知道'

  const handlePrimaryAction = () => {
    if (submittedOptionId) {
      handleNext()
      return
    }

    if (selectedOptionId) {
      void handleSubmit()
      return
    }

    void handleUnknown()
  }

  return (
    <PageContainer maxWidth="4xl" className="space-y-5">
      <WordPageHeader
        title="词汇量测验"
        description="选择最接近的释义，了解词汇掌握情况。"
        backHref="/word"
        actions={
          <Button
            variant="outline"
            size="icon"
            onClick={() => void loadQuiz()}
            aria-label="重新开始测验"
          >
            <RefreshCcw className="size-4" />
          </Button>
        }
      />

      <div className="grid gap-3 lg:grid-cols-[220px_minmax(0,1fr)]">
        <Card className="order-last h-fit gap-0 rounded-2xl py-0 shadow-none lg:order-first">
          <CardContent className="space-y-3 p-3">
            <div className="rounded-xl border p-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Gauge className="text-primary h-4 w-4" />
                估算词汇量
              </div>
              <div className="mt-2 text-3xl leading-none font-bold">
                {vocabularyEstimate.toLocaleString()}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border px-2 py-3">
                <div className="text-muted-foreground text-[11px]">已测试</div>
                <div className="mt-1 text-base font-semibold">{answeredCount}</div>
              </div>
              <div className="rounded-xl border px-2 py-3">
                <div className="text-muted-foreground text-[11px]">答对</div>
                <div className="mt-1 text-base font-semibold">{correctCount}</div>
              </div>
              <div className="rounded-xl border px-2 py-3">
                <div className="text-muted-foreground text-[11px]">正确率</div>
                <div className="mt-1 text-base font-semibold">{accuracy}%</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 gap-0 rounded-2xl py-0 shadow-none">
          <CardContent className="space-y-5 p-5">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 rounded-full p-2">
                <Brain className="text-primary h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">这个单词最接近哪个释义？</p>
                <p className="text-muted-foreground text-xs">
                  第 {answeredCount + 1} 题
                  <span className="hidden pointer-fine:inline"> · 按 1-4 选择，回车确认</span>
                </p>
              </div>
            </div>

            <div className="py-5 text-center">
              <div className="text-3xl font-semibold tracking-wide break-words sm:text-[2rem]">
                {currentQuestion.promptWord}
              </div>
            </div>

            <div className="grid gap-2.5">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedOptionId === option.id

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={!!submittedOptionId}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedOptionId(option.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${getOptionClasses(
                      !!submittedOptionId,
                      isSelected,
                      option.isCorrect
                    )}`}
                    title={option.text}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${
                          isSelected ? 'border-current' : 'border-muted-foreground/40'
                        }`}
                      >
                        {String.fromCharCode(65 + index)}
                      </div>
                      <span className="text-sm leading-5 break-words whitespace-normal sm:text-[15px]">
                        {option.text}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="flex justify-end gap-2 pt-0.5">
              <Button
                className="w-full"
                size="lg"
                onClick={handlePrimaryAction}
                disabled={isSubmittingAnswer}
              >
                {isSubmittingAnswer ? '计算中...' : primaryButtonLabel}
                {submittedOptionId && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  )
}
