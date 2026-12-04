'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { PageContainer } from '@/components/layout'
import { WordPageHeader } from '../components/WordPageHeader'
import { WordToolsNav } from '../components/WordToolsNav'
import { WordDataEditor } from '../components/WordDataEditor'
import { searchWord, createWord, classifyWordEducationLevel } from '../hooks/useWord'
import { Word } from '../types'
import { Search, Loader2, BookOpen, History, Volume2, X } from 'lucide-react'
import { useWordPronunciation } from '../hooks/useWordPronunciation'
import { toast } from 'sonner'
import Link from 'next/link'

const RECENT_KEY = 'word-search-recent'
const RECENT_LIMIT = 8

/** 最近搜索仅保存在本机浏览器，读写失败（隐私模式等）时静默忽略 */
function readRecent(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string') : []
  } catch {
    return []
  }
}

function writeRecent(items: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(items))
  } catch {
    // ignore
  }
}

export default function SearchWordPage() {
  const [keyword, setKeyword] = useState('')
  const [recent, setRecent] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const { playBritishPronunciation, playAmericanPronunciation } = useWordPronunciation()

  useEffect(() => {
    setRecent(readRecent())
  }, [])

  const rememberSearch = (term: string) => {
    setRecent(current => {
      const next = [
        term,
        ...current.filter(item => item.toLowerCase() !== term.toLowerCase()),
      ].slice(0, RECENT_LIMIT)
      writeRecent(next)
      return next
    })
  }

  const clearRecent = () => {
    setRecent([])
    writeRecent([])
  }

  const startNewSearch = () => {
    setSearchResult(null)
    setKeyword('')
    inputRef.current?.focus()
  }
  const [isSearching, setIsSearching] = useState(false)
  const [searchResult, setSearchResult] = useState<{
    found: boolean
    word?: Word
    keyword?: string
  } | null>(null)

  const handleSearch = async (term: string = keyword) => {
    const trimmed = term.trim()
    if (!trimmed) {
      toast.error('请输入要搜索的单词')
      return
    }

    setIsSearching(true)
    try {
      const result = await searchWord(trimmed)
      // Preserve the query even if API omits `keyword` when not found.
      setSearchResult({
        ...result,
        keyword: result.keyword?.trim() || trimmed,
      })

      rememberSearch(trimmed)
    } catch (error) {
      console.error('搜索失败:', error)
      setSearchResult(null)
      toast.error(error instanceof Error ? error.message : '搜索失败，请稍后重试')
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      void handleSearch()
    }
  }

  const handleCreateWord = async (data: {
    phonetic_us: string
    explanation: string
    example_sentences: Array<{ en: string; zh: string }>
    education_level_codes?: string[]
  }) => {
    if (!searchResult?.keyword) return

    try {
      let education_level_codes = data.education_level_codes
      if (!education_level_codes?.length) {
        try {
          education_level_codes = await classifyWordEducationLevel(searchResult.keyword)
        } catch {
          education_level_codes = []
        }
      }
      const result = await createWord({
        content: searchResult.keyword,
        phonetic_us: data.phonetic_us,
        explanation: data.explanation,
        example_sentences: data.example_sentences,
        education_level_codes: education_level_codes.length > 0 ? education_level_codes : undefined,
      })

      toast.success(
        education_level_codes.length > 0 ? '单词已添加并加入对应级别单词书' : '单词已添加到数据库'
      )

      // 显示创建成功的单词
      setSearchResult({
        found: true,
        word: result.word,
      })
    } catch (error) {
      console.error('创建单词失败:', error)
      throw error
    }
  }

  return (
    <PageContainer maxWidth="3xl">
      {/* 标题栏 */}
      <div className="mb-5 space-y-5">
        <WordPageHeader
          title="查单词"
          description="查找释义与例句，也可以补充词库中没有的单词。"
          backHref="/word"
        />
        <WordToolsNav />
      </div>

      <Card className="mb-5 gap-0 rounded-2xl py-0 shadow-none">
        <CardContent className="p-4">
          <div className="flex gap-2">
            <Input
              type="text"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入英文单词"
              aria-label="搜索单词"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="min-w-0 flex-1"
              ref={inputRef}
              autoFocus
            />
            <Button onClick={() => void handleSearch()} disabled={isSearching} aria-label="搜索">
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  搜索
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 搜索结果 */}
      {searchResult && (
        <>
          {searchResult.found && searchResult.word ? (
            // 找到单词 - 显示单词详情
            <Card className="gap-0 rounded-2xl py-0 shadow-none">
              <CardContent className="space-y-5 p-5 sm:p-6">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <h2 className="mb-2 text-3xl font-semibold break-words">
                      {searchResult.word.content}
                    </h2>
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      {searchResult.word.phonetic_us && (
                        <span className="text-muted-foreground mr-1">
                          /{searchResult.word.phonetic_us}/
                        </span>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label="英式发音"
                        onClick={() => void playBritishPronunciation(searchResult.word!.content)}
                      >
                        <Volume2 className="size-4" />英
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label="美式发音"
                        onClick={() => void playAmericanPronunciation(searchResult.word!.content)}
                      >
                        <Volume2 className="size-4" />美
                      </Button>
                    </div>

                    {/* 教育级别标签 */}
                    {searchResult.word.education_levels &&
                      searchResult.word.education_levels.length > 0 && (
                        <div className="mb-4 flex flex-wrap gap-2">
                          {searchResult.word.education_levels.map(level => (
                            <span
                              key={level.id}
                              className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs font-medium"
                            >
                              {level.name}
                            </span>
                          ))}
                        </div>
                      )}

                    {/* 释义 */}
                    {searchResult.word.explanation && (
                      <div className="bg-muted/50 mb-4 rounded-lg p-4">
                        <h3 className="mb-2 text-sm font-semibold">释义</h3>
                        <div className="break-words whitespace-pre-line">
                          {searchResult.word.explanation.split('\n').map((line, idx) => (
                            <p key={idx} className={idx > 0 ? 'mt-1' : ''}>
                              {line}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 例句 */}
                    {searchResult.word.example_sentences &&
                      searchResult.word.example_sentences.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-sm font-semibold">例句</h3>
                          {searchResult.word.example_sentences.map((example, index) => (
                            <div key={index} className="bg-muted/30 rounded-lg p-3 text-sm">
                              <div className="mb-1 flex items-start gap-2">
                                <p className="min-w-0 flex-1">{example.en}</p>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="-my-2 shrink-0"
                                  aria-label={`朗读例句 ${index + 1}`}
                                  onClick={() => void playAmericanPronunciation(example.en)}
                                >
                                  <Volume2 className="size-4" />
                                </Button>
                              </div>
                              <p className="text-muted-foreground text-xs">{example.zh}</p>
                            </div>
                          ))}
                        </div>
                      )}
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex flex-wrap justify-center gap-3 border-t pt-4">
                  <Button onClick={startNewSearch} variant="outline">
                    继续搜索
                  </Button>
                  <Link href="/word">
                    <Button variant="outline">返回首页</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            // 未找到单词 - 显示明确空态 + 创建表单
            <div className="space-y-4">
              <Card className="gap-0 rounded-2xl py-0 shadow-none">
                <CardContent className="space-y-2 p-4 text-center">
                  <p className="text-sm font-medium">
                    未找到单词「{searchResult.keyword ?? keyword}」
                  </p>
                  <p className="text-muted-foreground text-xs">
                    可以使用下方表单或 AI 生成释义并添加到词库
                  </p>
                </CardContent>
              </Card>
              <WordDataEditor
                wordContent={searchResult.keyword ?? keyword}
                onSave={handleCreateWord}
                saveButtonText="创建并保存"
              />

              <div className="flex justify-center">
                <Button onClick={() => setSearchResult(null)} variant="outline">
                  取消
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* 空状态提示 */}
      {!searchResult && recent.length > 0 && (
        <section className="mb-5 space-y-2" aria-labelledby="recent-searches">
          <div className="flex items-center justify-between">
            <h2
              id="recent-searches"
              className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium"
            >
              <History className="size-3.5" />
              最近查过
            </h2>
            <Button variant="ghost" size="sm" onClick={clearRecent} aria-label="清空记录">
              <X className="size-3.5" />
              清空
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recent.map(term => (
              <Button
                key={term}
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={isSearching}
                onClick={() => {
                  setKeyword(term)
                  void handleSearch(term)
                }}
              >
                {term}
              </Button>
            ))}
          </div>
        </section>
      )}

      {!searchResult && recent.length === 0 && (
        <Card className="gap-0 rounded-2xl py-0 shadow-none">
          <CardContent className="space-y-4 p-8 text-center">
            <BookOpen className="text-muted-foreground mx-auto h-12 w-12" />
            <div>
              <h2 className="mb-1 text-lg font-semibold">搜索单词</h2>
              <p className="text-muted-foreground text-sm">
                输入单词进行搜索，如果单词不存在可以用 AI 生成并添加
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </PageContainer>
  )
}
