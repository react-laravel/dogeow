'use client'

import { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { PillTabsList, PillTabsTrigger } from '@/components/ui/pill-tabs'
import { PageContainer, PageTitle } from '@/components/layout'
import AutoSaveStatus from './AutoSaveStatus'

interface ItemFormLayoutProps {
  title: string
  onBack: () => void
  children: {
    basicInfo: ReactNode
    detailInfo: ReactNode
  }
  footer?: ReactNode
  actionButton?: ReactNode
  autoSaving?: boolean
  lastSaved?: Date | null
}

export default function ItemFormLayout({
  title,
  onBack,
  children,
  footer,
  actionButton,
  autoSaving,
  lastSaved,
}: ItemFormLayoutProps) {
  return (
    <PageContainer>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="h-10 w-10 shrink-0"
            aria-label="返回"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <PageTitle>{title}</PageTitle>
          {autoSaving !== undefined && lastSaved !== undefined && (
            <AutoSaveStatus autoSaving={autoSaving} lastSaved={lastSaved} />
          )}
          {actionButton}
        </div>
      </div>

      <div className="pb-20">
        <Tabs defaultValue="basic" className="w-full">
          <PillTabsList className="mx-auto mb-2 grid w-full max-w-md grid-cols-2">
            <PillTabsTrigger value="basic">基本信息</PillTabsTrigger>
            <PillTabsTrigger value="details">详细信息</PillTabsTrigger>
          </PillTabsList>

          <TabsContent value="basic" className="space-y-6">
            {children.basicInfo}
          </TabsContent>

          <TabsContent value="details" className="space-y-6">
            {children.detailInfo}
          </TabsContent>
        </Tabs>

        {footer && <div className="mt-6 w-full">{footer}</div>}
      </div>
    </PageContainer>
  )
}
