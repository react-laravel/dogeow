'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Edit, Trash2, Lock } from 'lucide-react'
import { formatDate, formatDateTime, calculateDaysDifference } from '@/lib/helpers/dateUtils'
import { PageContainer, PageTitle } from '@/components/layout'
import { toast } from 'sonner'
import { useItemStore } from '@/app/thing/stores/itemStore'
import { useItem } from '../services/api'
import { useItemRmbgRefresh } from '../hooks/useItemRmbgRefresh'
import { DeleteConfirmationDialog } from '@/components/ui/DeleteConfirmationDialog'
import { isLightColor } from '@/lib/helpers'
import { Item, Tag } from '@/app/thing/types'
import { ItemRelationsDisplay } from '../components/ItemRelationsDisplay'
import { StatusIndicator } from '../components/item-detail/components/StatusIndicator'
import { ImageGallery } from '../components/item-detail/components/ImageGallery'
import { LocationSummary } from '../components/item-detail/components/LocationSummary'
import { useAuth } from '@/hooks/useAuth'

// 标签渲染组件
const TagsDisplay = ({ tags }: { tags: Tag[] }) => {
  if (!tags || tags.length === 0) return null

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <h3 className="text-muted-foreground mt-1 text-xs font-medium">标签:</h3>
      {tags.map((tag: Tag) => (
        <Badge
          key={tag.id}
          style={{
            backgroundColor: tag.color || '#3b82f6',
            color: isLightColor(tag.color || '#3b82f6') ? '#000' : '#fff',
          }}
          className="h-6 px-2"
        >
          {tag.name}
        </Badge>
      ))}
    </div>
  )
}

// 信息卡片组件
const InfoCard = ({
  label,
  value,
  className = '',
}: {
  label: string
  value: string | number
  className?: string
}) => (
  <div className={`bg-background rounded-lg border p-3 shadow-sm ${className}`}>
    <h3 className="text-muted-foreground text-xs font-medium">{label}</h3>
    <p className="text-sm font-semibold">{value}</p>
  </div>
)

// 基本信息标签组件
const StatusBadges = ({ item }: { item: Item }) => {
  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className="px-3 py-1 text-sm">
        {item.category?.name ?? '未分类'}
      </Badge>
    </div>
  )
}

// 位置信息组件
const LocationInfo = ({ item }: { item: Item }) => {
  const hasLocation = item.area_id || item.room_id || item.spot_id

  if (!hasLocation) {
    return (
      <div className="bg-background flex h-20 items-center justify-center rounded-lg border p-3 shadow-sm">
        <p className="text-muted-foreground text-sm">未指定存放位置</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        {item.spot?.room?.area?.name && <InfoCard label="区域" value={item.spot.room.area.name} />}
        {item.spot?.room?.name && <InfoCard label="房间" value={item.spot.room.name} />}
        {item.spot?.name && <InfoCard label="位置" value={item.spot.name} />}
      </div>
    </div>
  )
}

// 时间信息组件
const TimeInfo = ({ item }: { item: Item }) => {
  return (
    <div className="relative">
      <div className="space-y-6">
        {item.expiry_date && <InfoCard label="过期日期" value={formatDate(item.expiry_date)} />}

        <InfoCard label="创建时间" value={formatDateTime(item.created_at)} />
        <InfoCard label="更新时间" value={formatDateTime(item.updated_at)} />
      </div>

      {/* 天数差显示 */}
      {item.expiry_date && (
        <div className="absolute right-4" style={{ top: '23%' }}>
          <div className="bg-background rounded-full border px-3 py-2 shadow-md">
            <span className="text-foreground text-xs font-medium whitespace-nowrap">
              {calculateDaysDifference(item.created_at, item.expiry_date) ?? 0}天
            </span>
          </div>
        </div>
      )}

      <div className="absolute right-4" style={{ top: item.expiry_date ? '59%' : '36%' }}>
        <div className="bg-background rounded-full border px-3 py-2 shadow-md">
          <span className="text-foreground text-xs font-medium whitespace-nowrap">
            {calculateDaysDifference(item.created_at, item.updated_at) ?? 0}天
          </span>
        </div>
      </div>
    </div>
  )
}

// 加载状态组件
const LoadingState = () => (
  <PageContainer>
    <div className="flex h-64 items-center justify-center">
      <p>加载中...</p>
    </div>
  </PageContainer>
)

// 错误状态组件
const ErrorState = ({ error, onBack }: { error?: Error; onBack: () => void }) => (
  <PageContainer>
    <div className="flex h-64 flex-col items-center justify-center">
      <p className="mb-4 text-red-500">{error?.message ?? '物品不存在'}</p>
      <Button onClick={onBack}>
        <ArrowLeft className="mr-2 h-4 w-4" /> 返回物品列表
      </Button>
    </div>
  </PageContainer>
)

export default function ItemDetail() {
  const params = useParams()
  const router = useRouter()
  const { deleteItem } = useItemStore()
  const { user } = useAuth()
  const itemId = useMemo(() => {
    const raw = (params as Record<string, string | string[] | undefined>)?.id
    const idString = Array.isArray(raw) ? raw[0] : raw
    const parsed = Number.parseInt(idString ?? '', 10)
    return Number.isFinite(parsed) ? parsed : NaN
  }, [params])

  const { data: item, error, isLoading: loading, mutate } = useItem(itemId)
  useItemRmbgRefresh(item, () => mutate())
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  // 检查是否可以编辑（是否为物品所有者）
  const canEdit = useMemo(() => {
    return user && item && item.user?.id === user.id
  }, [user, item])

  const handleEdit = useCallback(() => {
    if (!Number.isFinite(itemId)) return
    router.push(`/thing/${itemId}/edit`)
  }, [router, itemId])

  const handleDelete = useCallback(async () => {
    try {
      if (!Number.isFinite(itemId)) throw new Error('无效的物品编号')
      await deleteItem(itemId)
      toast.success('物品已成功删除')
      router.push('/thing')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '发生错误，请重试')
    } finally {
      setDeleteDialogOpen(false)
    }
  }, [deleteItem, itemId, router])

  const handleBack = useCallback(() => router.push('/thing'), [router])

  // Keep active image index within bounds whenever images change
  useEffect(() => {
    const length = item?.images?.length ?? 0
    if (length === 0) {
      if (activeImageIndex !== 0) setActiveImageIndex(0)
      return
    }
    if (activeImageIndex > length - 1) setActiveImageIndex(0)
    if (activeImageIndex < 0) setActiveImageIndex(0)
  }, [item?.images, activeImageIndex])

  if (loading) return <LoadingState />
  if (error || (!loading && !item)) return <ErrorState error={error} onBack={handleBack} />
  if (!item) return null

  const trimmedDescription = item.description?.trim()
  const hasDescription =
    Boolean(trimmedDescription) &&
    trimmedDescription !== '无描述' &&
    trimmedDescription !== '暂无描述'

  return (
    <PageContainer>
      {/* 页面头部 */}
      <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex w-full items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="h-10 w-10 shrink-0"
            aria-label="返回"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <StatusIndicator status={item.status} />
            <PageTitle className="truncate">{item.name}</PageTitle>
            {!item.is_public ? (
              <span className="text-muted-foreground shrink-0" aria-label="私有物品">
                <Lock className="h-4 w-4" />
              </span>
            ) : null}
          </div>
          {/* 只有物品所有者才能编辑/删除 */}
          {canEdit ? (
            <div className="ml-auto flex shrink-0 justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleEdit}
                className="h-10 w-10"
                aria-label="编辑"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:text-destructive hover:bg-destructive/10 h-10 w-10"
                onClick={() => setDeleteDialogOpen(true)}
                aria-label="删除"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {/* 内容标签页 */}
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="mb-6 grid w-full grid-cols-3">
          <TabsTrigger value="basic">基本信息</TabsTrigger>
          <TabsTrigger value="details">详细信息</TabsTrigger>
          <TabsTrigger value="relations">关联物品</TabsTrigger>
        </TabsList>

        {/* 基本信息标签页 */}
        <TabsContent value="basic">
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <StatusBadges item={item} />
              <TagsDisplay tags={item.tags ?? []} />
            </CardHeader>
            <CardContent className="space-y-6">
              <LocationSummary item={item} />

              {/* 图片展示 */}
              <ImageGallery
                images={item.images}
                itemName={item.name}
                activeIndex={activeImageIndex}
                onIndexChange={setActiveImageIndex}
              />
              {canEdit && (item.images?.length ?? 0) === 0 ? (
                <Button variant="outline" className="h-10 w-full" onClick={handleEdit}>
                  添加图片
                </Button>
              ) : null}

              {/* 描述 */}
              {hasDescription ? (
                <div className="bg-muted/30 rounded-lg p-3">
                  <h3 className="text-muted-foreground mb-1 text-sm font-medium">描述</h3>
                  <p className="text-xs">{trimmedDescription}</p>
                </div>
              ) : null}

              {/* 基本信息卡片 */}
              {(item.quantity > 1 || item.purchase_price || item.purchase_date) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {item.quantity > 1 && <InfoCard label="数量" value={item.quantity} />}
                  {item.purchase_price && (
                    <InfoCard label="价格" value={`¥${item.purchase_price}`} />
                  )}
                  {item.purchase_date && (
                    <InfoCard label="购买日期" value={formatDate(item.purchase_date)} />
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 详细信息标签页 */}
        <TabsContent value="details">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* 时间信息 */}
            <Card className="overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle>时间信息</CardTitle>
              </CardHeader>
              <CardContent>
                <TimeInfo item={item} />
              </CardContent>
            </Card>

            {/* 存放位置 */}
            <Card className="overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle>存放位置</CardTitle>
              </CardHeader>
              <CardContent>
                <LocationInfo item={item} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 关联物品标签页 */}
        <TabsContent value="relations">
          <Card className="overflow-hidden">
            <CardContent className="pt-6">
              <ItemRelationsDisplay itemId={itemId} canEdit={canEdit ?? false} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 删除确认对话框 */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        itemName={item.name}
      />
    </PageContainer>
  )
}
