'use client'

import { useRef, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CheckCircle, XCircle } from 'lucide-react'
import { Word } from '../types'
import { useWordPronunciation } from '../hooks/useWordPronunciation'

interface FillBlankCardProps {
  word: Word
  onNext: (correct: boolean) => void
}

/** 答错一次后给出首字母提示再试；第二次仍错或点「不会」则揭晓答案 */
const MAX_ATTEMPTS = 2

export function FillBlankCard({ word, onNext }: FillBlankCardProps) {
  const [userInput, setUserInput] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const { playBritishPronunciation, playAmericanPronunciation } = useWordPronunciation()

  // 随机选择一个例句
  const [selectedExample] = useState(() => {
    if (word.example_sentences && word.example_sentences.length > 0) {
      const randomIndex = Math.floor(Math.random() * word.example_sentences.length)
      return word.example_sentences[randomIndex]
    }
    return null
  })

  const showHint = attempts > 0 && !showResult
  // 一两个字母的词给首字母等于直接揭晓，改用释义提示
  const useLetterHint = word.content.length > 2
  const meaningHint = word.explanation
    ?.split('\n')
    .find(line => line.trim())
    ?.trim()
  const blank =
    showHint && useLetterHint
      ? word.content[0] + '_'.repeat(Math.max(0, word.content.length - 1))
      : '_'.repeat(word.content.length)

  // 将例句中的单词替换为下划线
  const maskedSentence = selectedExample
    ? selectedExample.en.replace(new RegExp(`\\b${escapeRegExp(word.content)}\\b`, 'gi'), blank)
    : ''

  // 状态在 word 切换时通过父组件 key={word.id} 重置

  const handleSubmit = () => {
    const answer = userInput.trim()
    if (!answer || showResult) return

    const correct = answer.toLowerCase() === word.content.toLowerCase()
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)

    if (correct || nextAttempts >= MAX_ATTEMPTS) {
      setIsCorrect(correct)
      setShowResult(true)
      return
    }
    inputRef.current?.select()
  }

  const handleGiveUp = () => {
    setIsCorrect(false)
    setShowResult(true)
  }

  const handleNext = () => {
    onNext(isCorrect)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (!showResult) {
        handleSubmit()
      } else {
        handleNext()
      }
    }
  }

  if (!selectedExample) {
    return (
      <Card className="w-full gap-0 rounded-2xl py-0 shadow-none">
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">该单词没有例句</p>
          <Button onClick={() => onNext(false)} className="mt-4">
            下一个
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full gap-0 rounded-2xl py-0 shadow-none">
      <CardContent className="space-y-6 p-5 sm:p-8">
        {/* 提示信息 */}
        <div className="text-center">
          <h3 className="text-muted-foreground mb-2 text-sm">根据例句填写单词</h3>
          <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-2 text-sm">
            {word.phonetic_us && <span>/{word.phonetic_us}/</span>}
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void playBritishPronunciation(word.content)}
                className="h-10 px-3 text-sm"
                aria-label="英式发音"
              >
                英
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void playAmericanPronunciation(word.content)}
                className="h-10 px-3 text-sm"
                aria-label="美式发音"
              >
                美
              </Button>
            </div>
          </div>
        </div>

        {/* 例句（挖空） */}
        <div className="bg-muted/50 space-y-3 rounded-xl p-4">
          <p className="text-base leading-loose break-words">{maskedSentence}</p>
          <p className="text-muted-foreground text-sm">{selectedExample.zh}</p>
        </div>

        {/* 输入框 */}
        <div className="space-y-3">
          <Input
            type="text"
            value={userInput}
            onChange={e => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            ref={inputRef}
            placeholder={`${word.content.length} 个字母`}
            aria-label="单词答案"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            readOnly={showResult}
            className="h-12 text-center text-lg"
            autoFocus
          />

          {showHint && (
            <p role="status" className="text-center text-sm text-amber-700 dark:text-amber-300">
              {useLetterHint
                ? `不对，再试一次：首字母是「${word.content[0]}」`
                : meaningHint
                  ? `不对，再试一次：${meaningHint}`
                  : '不对，再试一次'}
            </p>
          )}

          {/* 结果显示 */}
          {showResult && (
            <div
              role="status"
              className={`flex flex-wrap items-center justify-center gap-2 rounded-lg p-3 ${
                isCorrect
                  ? 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300'
                  : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
              }`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">
                    {attempts > 1 ? '正确（提示后答出）' : '正确！'}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5" />
                  <span className="font-medium">答案是：{word.content}</span>
                </>
              )}
            </div>
          )}

          {/* 完整释义（仅错误时显示） */}
          {showResult && !isCorrect && word.explanation && (
            <div className="bg-muted/30 rounded-lg p-3 text-sm">
              <p className="text-muted-foreground mb-1 text-xs font-medium">中文释义</p>
              <div className="whitespace-pre-line">
                {word.explanation.split('\n').map((line, idx) => (
                  <p key={idx} className={idx > 0 ? 'mt-1' : ''}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-center gap-3 pt-2">
          {!showResult ? (
            <>
              <Button onClick={handleGiveUp} variant="outline" size="lg" className="shrink-0">
                不会
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1"
                size="lg"
                disabled={!userInput.trim()}
              >
                提交答案
              </Button>
            </>
          ) : (
            <Button onClick={handleNext} className="w-full" size="lg">
              下一个
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
