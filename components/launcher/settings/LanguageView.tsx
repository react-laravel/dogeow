'use client'

import React from 'react'
import { LanguageSelector } from '@/components/ui/language-selector'
import { useLanguageDetection } from '@/hooks/useTranslation'
import { useLanguageStore } from '@/stores/languageStore'
import { RefreshCw, Check, Globe } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface LanguageViewProps {
  onBack: () => void
  showBackButton?: boolean
}

export function LanguageView({ onBack, showBackButton = true }: LanguageViewProps) {
  const { refreshDetection, isDetecting, detectionStats } = useLanguageDetection()
  const { isAutoDetected } = useLanguageStore()

  return (
    <div className="flex flex-col gap-4">
      {/* 语言检测信息 */}
      <div className="bg-muted/50 flex items-center justify-between rounded-xl px-4 py-3">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Globe className="h-4 w-4" />
          <span>基于浏览器设置检测</span>
          {detectionStats.confidence > 0 && (
            <Badge variant="outline" className="text-xs">
              {Math.round(detectionStats.confidence * 100)}%
            </Badge>
          )}
        </div>
        <button
          type="button"
          onClick={refreshDetection}
          disabled={isDetecting}
          className="hover:bg-muted flex size-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50"
          title="重新检测语言"
          aria-label="重新检测语言"
        >
          <RefreshCw className={`h-4 w-4 ${isDetecting ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* 语言选择器 */}
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">选择语言</span>
        <LanguageSelector variant="list" showFlag showDetectionInfo={false} />
      </div>

      {/* 当前语言信息 */}
      {isAutoDetected && (
        <div className="bg-muted/30 text-muted-foreground flex items-center gap-2 rounded-xl px-4 py-3 text-sm">
          <Check className="h-4 w-4 text-green-500" />
          <span>当前使用自动检测语言</span>
        </div>
      )}
    </div>
  )
}
