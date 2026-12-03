'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useNavStore } from '@/app/nav/stores/navStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { DeleteConfirmationDialog } from '@/components/ui/DeleteConfirmationDialog'
import { PageContainer, PageHeader } from '@/components/layout'
import { useTranslation } from '@/hooks/useTranslation'
import { NavForm } from '../../components/NavForm'
import { NavItem } from '@/app/nav/types'

function EditFormSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="加载中">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
      <Skeleton className="h-11 w-full" />
    </div>
  )
}

export default function EditNavPage() {
  const params = useParams()
  const router = useRouter()
  const { t } = useTranslation()
  const fetchItem = useNavStore(state => state.fetchItem)
  const deleteItem = useNavStore(state => state.deleteItem)
  const [loading, setLoading] = useState(true)
  const [item, setItem] = useState<NavItem | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const itemId = Number(params.id)

  useEffect(() => {
    let isMounted = true

    const loadData = async () => {
      try {
        // 直接按 ID 获取，隐藏的导航项同样可以编辑
        const currentItem = await fetchItem(itemId)
        if (isMounted) {
          setItem(currentItem)
        }
      } catch (error) {
        console.error('加载数据失败:', error)
        if (isMounted) {
          toast.error(t('nav.item_not_found', '找不到导航项'))
          router.push('/nav')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    void loadData()

    return () => {
      isMounted = false
    }
  }, [fetchItem, itemId, router, t])

  const backHref = item ? `/nav?category=${item.nav_category_id}` : '/nav'

  const handleDelete = async () => {
    if (!item) return
    try {
      await deleteItem(item.id)
      toast.success('导航项删除成功')
      router.push(backHref)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '删除失败，请稍后再试')
    } finally {
      setConfirmOpen(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title={t('nav.edit_nav', '编辑导航')}
        description={t('nav.edit_description', '更新站点信息后保存即可生效。')}
        showBackButton
        onBackClick={() => router.push(backHref)}
        actions={
          item ? (
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive h-10 w-10"
              onClick={() => setConfirmOpen(true)}
              aria-label={t('common.delete', '删除')}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : null
        }
      />

      <Card className="mx-auto max-w-2xl">
        <CardContent className="pt-6">
          {loading ? <EditFormSkeleton /> : item ? <NavForm item={item} /> : null}
        </CardContent>
      </Card>

      {item ? (
        <DeleteConfirmationDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          onConfirm={handleDelete}
          itemName={item.name}
        />
      ) : null}
    </PageContainer>
  )
}
