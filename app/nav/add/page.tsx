'use client'

import { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { PageContainer, PageHeader } from '@/components/layout'
import { useTranslation } from '@/hooks/useTranslation'
import { NavForm } from '../components/NavForm'
import { parseCategoryParam } from '../utils/filterItems'

function AddNavContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t } = useTranslation()
  const category = parseCategoryParam(searchParams.get('category'))
  const defaultCategoryId = category === 'all' ? undefined : category

  return (
    <PageContainer>
      <PageHeader
        title={t('nav.add_nav', '添加导航')}
        description={t('nav.add_description', '粘贴网址，自动获取名称与图标。')}
        showBackButton
        onBackClick={() =>
          router.push(defaultCategoryId ? `/nav?category=${defaultCategoryId}` : '/nav')
        }
      />

      <Card className="mx-auto max-w-2xl">
        <CardContent className="pt-6">
          <NavForm defaultCategoryId={defaultCategoryId} />
        </CardContent>
      </Card>
    </PageContainer>
  )
}

export default function AddNavPage() {
  return (
    <Suspense fallback={null}>
      <AddNavContent />
    </Suspense>
  )
}
