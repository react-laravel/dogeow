'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Copy, ImagePlus, FileText, Download, Eraser, Upload, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/helpers'
import {
  MAX_FILE_SIZE,
  formatBytes,
  getExtensionFromDataUrl,
  parseBase64Input,
  stripDataUrlPrefix,
} from './base64-image/base64Utils'

const writeToClipboard = async (text: string): Promise<boolean> => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // fallback
    }
  }
  try {
    const el = document.createElement('textarea')
    el.value = text
    el.style.position = 'fixed'
    el.style.left = '-9999px'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  } catch {
    return false
  }
}

export default function Base64Image() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileBase64, setFileBase64] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [pasteRaw, setPasteRaw] = useState('')
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [imageLoadFailed, setImageLoadFailed] = useState(false)
  const [copyBusy, setCopyBusy] = useState(false)
  const [activeTab, setActiveTab] = useState('file-to-base64')
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null)

  const handleCopy = useCallback(
    async (text: string) => {
      if (copyBusy || !text) return
      setCopyBusy(true)
      const ok = await writeToClipboard(text)
      setCopyBusy(false)
      if (ok) toast.success('已复制到剪贴板')
      else toast.error('复制失败，请手动复制')
    },
    [copyBusy]
  )

  const readFile = useCallback((file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      toast.error(
        `文件过大（${formatBytes(file.size)}），请选择 ${formatBytes(MAX_FILE_SIZE)} 以内的文件`
      )
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setFileBase64(reader.result as string)
      setFileName(file.name)
      setFileSize(file.size)
    }
    reader.onerror = () => toast.error('读取文件失败，请重试')
    reader.readAsDataURL(file)
  }, [])

  const openFilePicker = useCallback(() => fileInputRef.current?.click(), [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) readFile(file)
    },
    [readFile]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => setIsDragging(false), [])

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) readFile(file)
      e.target.value = ''
    },
    [readFile]
  )

  const clearFile = useCallback(() => {
    setFileBase64('')
    setFileName('')
    setFileSize(0)
  }, [])

  const handlePasteChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value
    setPasteRaw(v)
    setImageLoadFailed(false)
    setImageSize(null)
    setImagePreviewUrl(parseBase64Input(v))
  }, [])

  const clearPaste = useCallback(() => {
    setPasteRaw('')
    setImagePreviewUrl(null)
    setImageLoadFailed(false)
    setImageSize(null)
  }, [])

  // 在「文件 → Base64」页直接粘贴剪贴板里的图片/文件（如截图）
  useEffect(() => {
    if (activeTab !== 'file-to-base64') return
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target
      if (target instanceof Element && target.closest('input, textarea, [contenteditable="true"]'))
        return
      const file = e.clipboardData?.files?.[0]
      if (!file) return
      e.preventDefault()
      readFile(file)
    }
    document.addEventListener('paste', handlePaste)
    return () => document.removeEventListener('paste', handlePaste)
  }, [activeTab, readFile])

  const showPasteError = Boolean(pasteRaw.trim()) && (!imagePreviewUrl || imageLoadFailed)

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
        <TabsList className="bg-muted/40 grid h-10 w-full grid-cols-2 p-1">
          <TabsTrigger value="file-to-base64" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            文件 → Base64
          </TabsTrigger>
          <TabsTrigger value="base64-to-image" className="flex items-center gap-2">
            <ImagePlus className="h-4 w-4" />
            Base64 → 图片
          </TabsTrigger>
        </TabsList>

        <TabsContent value="file-to-base64" className="space-y-5">
          <Card className="border-border/60 bg-muted/10">
            <CardContent className="p-4">
              {/* 整个区域可点击选择文件，也可拖放 */}
              <div
                role="button"
                tabIndex={0}
                aria-label="选择或拖放文件"
                onClick={openFilePicker}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openFilePicker()
                  }
                }}
                data-dragging={isDragging || undefined}
                className={cn(
                  'border-border/60 flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center transition-colors',
                  'hover:border-primary/50 hover:bg-muted/20 focus-visible:outline-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                  isDragging && 'border-primary bg-primary/10'
                )}
              >
                <Upload className="text-muted-foreground h-6 w-6" aria-hidden="true" />
                <p className="text-muted-foreground text-sm">
                  {isDragging ? '松开即可读取文件' : '点击选择文件，或拖放到此处'}
                </p>
                <p className="text-muted-foreground/80 text-xs">
                  最大 {formatBytes(MAX_FILE_SIZE)}
                  <span className="hidden sm:inline"> · 也可以直接 Ctrl/⌘ + V 粘贴截图</span>
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept="image/*,*/*"
                  onChange={handleFileInput}
                  aria-label="选择文件"
                />
              </div>

              {fileBase64 && (
                <div className="mt-4 space-y-3">
                  <p className="text-muted-foreground text-xs break-all">
                    已加载: {fileName} · {formatBytes(fileSize)} → Base64{' '}
                    {formatBytes(fileBase64.length)}
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    {fileBase64.startsWith('data:image') && (
                      <div className="border-border/60 bg-muted/30 self-start overflow-hidden rounded-md border">
                        <Image
                          src={fileBase64}
                          alt="预览"
                          width={192}
                          height={128}
                          unoptimized
                          className="h-auto max-h-32 w-auto max-w-48 object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <textarea
                        readOnly
                        aria-label="Base64 结果"
                        className="border-input bg-muted/20 h-32 w-full resize-y rounded-md border px-3 py-2 font-mono text-xs"
                        value={fileBase64}
                        rows={6}
                        onFocus={e => e.target.select()}
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          className="h-9"
                          onClick={() => handleCopy(fileBase64)}
                          disabled={copyBusy}
                        >
                          <Copy className="mr-2 h-4 w-4" />
                          复制 Base64
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="h-9"
                          onClick={() => handleCopy(stripDataUrlPrefix(fileBase64))}
                          disabled={copyBusy}
                        >
                          <Copy className="mr-2 h-4 w-4" />
                          复制纯 Base64
                        </Button>
                        <Button type="button" variant="ghost" className="h-9" onClick={clearFile}>
                          <Eraser className="mr-2 h-4 w-4" />
                          清空
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="base64-to-image" className="space-y-5">
          <Card className="border-border/60 bg-muted/10">
            <CardContent className="p-4">
              <label htmlFor="base64-paste" className="text-muted-foreground mb-2 block text-sm">
                粘贴 Base64 字符串（可带{' '}
                <code className="bg-muted rounded px-1">data:...;base64,</code> 前缀）
              </label>
              <textarea
                id="base64-paste"
                className="border-input bg-muted/20 h-32 w-full resize-y rounded-md border px-3 py-2 font-mono text-xs"
                placeholder="data:image/png;base64,iVBORw0KGgo... 或直接粘贴纯 base64"
                value={pasteRaw}
                onChange={handlePasteChange}
                aria-invalid={showPasteError || undefined}
                spellCheck={false}
                rows={6}
              />
              {showPasteError && (
                <p role="alert" className="text-destructive mt-2 flex items-center gap-1 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  无法识别为有效的 Base64 图片数据
                </p>
              )}
              {!pasteRaw.trim() && (
                <p className="text-muted-foreground mt-2 text-xs">粘贴后会立即显示图片预览</p>
              )}
              {imagePreviewUrl && !imageLoadFailed && (
                <div className="mt-4 space-y-2">
                  <p className="text-muted-foreground text-xs">
                    预览
                    {imageSize && (
                      <span data-testid="image-size">
                        {' '}
                        · {imageSize.width} × {imageSize.height} px · 约{' '}
                        {formatBytes(
                          Math.floor((stripDataUrlPrefix(imagePreviewUrl).length * 3) / 4)
                        )}
                      </span>
                    )}
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                    <div className="border-border/60 bg-muted/30 self-start overflow-hidden rounded-md border">
                      <Image
                        src={imagePreviewUrl}
                        alt="Base64 解码预览"
                        width={400}
                        height={256}
                        unoptimized
                        onError={() => setImageLoadFailed(true)}
                        onLoad={e =>
                          setImageSize({
                            width: e.currentTarget.naturalWidth,
                            height: e.currentTarget.naturalHeight,
                          })
                        }
                        className="h-auto max-h-64 w-auto max-w-full object-contain"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="outline" className="h-9" asChild>
                        <a
                          href={imagePreviewUrl}
                          download={`image.${getExtensionFromDataUrl(imagePreviewUrl)}`}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          下载图片
                        </a>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-9"
                        onClick={() => handleCopy(imagePreviewUrl)}
                        disabled={copyBusy}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        复制 Data URL
                      </Button>
                    </div>
                  </div>
                </div>
              )}
              {pasteRaw && (
                <Button type="button" variant="ghost" className="mt-2 h-9" onClick={clearPaste}>
                  <Eraser className="mr-2 h-4 w-4" />
                  清空
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
