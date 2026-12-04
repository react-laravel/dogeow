'use client'

import { useState, useEffect, Suspense, useMemo, useRef, useCallback } from 'react'
import { Plus, Settings, Lock, Search, X, Info, ArrowUpDown, Check, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useRouter, useSearchParams } from 'next/navigation'
import { useNavStore } from '@/app/nav/stores/navStore'
import { useThemeStore, getCurrentThemeColor } from '@/stores/themeStore'
import useAuthStore from '@/stores/authStore'
import { useLoginTrigger } from '@/hooks/useLoginTrigger'
import { useTranslation } from '@/hooks/useTranslation'
import { NavCard } from './components/NavCard'
import { SortableNavGrid } from './components/SortableNavGrid'
import { FrequentNavItems } from './components/FrequentNavItems'
import { toast } from 'sonner'
import { NavCategory, NavItem } from '@/app/nav/types'
import { PageContainer } from '@/components/layout'
import { cn } from '@/lib/helpers'
import {
  countItemsByCategory,
  filterNavItems,
  getFrequentItems,
  parseCategoryParam,
  sortItemsByCategory,
  type CategoryFilter,
} from './utils/filterItems'

/**
 * 判断键盘事件是否发生在可编辑元素内
 */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  )
}

function SearchBar({
  value,
  onSearch,
  onSubmit,
}: {
  value: string
  onSearch: (term: string) => void
  onSubmit: () => void
}) {
  const [localSearch, setLocalSearch] = useState(value)
  const [prevValue, setPrevValue] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)
  const latestRef = useRef(value)

  // 外部清空/修改搜索词（如切换分类）时同步输入框
  if (value !== prevValue) {
    setPrevValue(value)
    setLocalSearch(value)
  }

  useEffect(() => {
    latestRef.current = value
  }, [value])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== latestRef.current) {
        onSearch(localSearch)
      }
    }, 200)
    return () => clearTimeout(timer)
  }, [localSearch, onSearch])

  // 按 "/" 快速聚焦搜索框
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !isEditableTarget(e.target)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const clear = () => {
    setLocalSearch('')
    onSearch('')
    inputRef.current?.focus()
  }

  return (
    <div className="relative min-w-0 flex-1">
      <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
      <Input
        ref={inputRef}
        type="search"
        enterKeyHint="go"
        placeholder="搜索名称、描述或网址"
        value={localSearch}
        onChange={e => setLocalSearch(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault()
            // 立即同步搜索词再打开首个结果
            if (localSearch !== latestRef.current) onSearch(localSearch)
            onSubmit()
          } else if (e.key === 'Escape' && localSearch) {
            e.preventDefault()
            clear()
          }
        }}
        className="bg-background h-10 pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
        aria-label="搜索导航"
        aria-keyshortcuts="/"
      />
      {localSearch ? (
        <button
          type="button"
          onClick={clear}
          className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md"
          aria-label="清除搜索"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  )
}

function CategoryTabs({
  categories,
  counts,
  total,
  selectedCategory,
  onSelect,
  themeColor,
}: {
  categories: NavCategory[]
  counts: Record<number, number>
  total: number
  selectedCategory: CategoryFilter
  onSelect: (id: CategoryFilter) => void
  themeColor: { color: string }
}) {
  const renderButton = (
    key: string,
    label: string,
    count: number,
    isActive: boolean,
    onClick: () => void
  ) => (
    <button
      key={key}
      type="button"
      role="tab"
      aria-selected={isActive}
      title={label}
      className={cn(
        'flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-left text-sm whitespace-nowrap transition-colors sm:w-full sm:px-2.5',
        isActive
          ? 'font-medium text-white shadow-sm'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground bg-muted/40 sm:bg-transparent'
      )}
      style={isActive ? { background: themeColor.color } : undefined}
      onClick={onClick}
    >
      <span className="truncate sm:flex-1">{label}</span>
      <span className={cn('text-xs tabular-nums', isActive ? 'text-white/80' : 'opacity-60')}>
        {count}
      </span>
    </button>
  )

  return (
    <nav
      className="-mx-4 flex shrink-0 gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:w-36 sm:flex-col sm:gap-1 sm:self-start sm:overflow-visible sm:rounded-xl sm:bg-muted/30 sm:p-1.5"
      aria-label="导航分类"
      role="tablist"
    >
      {renderButton('all', '全部', total, selectedCategory === 'all', () => onSelect('all'))}
      {categories.map(cat =>
        renderButton(
          String(cat.id),
          cat.name,
          counts[cat.id] ?? 0,
          selectedCategory === cat.id,
          () => onSelect(cat.id)
        )
      )}
    </nav>
  )
}

function NavListSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      role="status"
      aria-label="加载中"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-2.5 rounded-xl border p-2.5">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}

function NavContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // 兼容旧的 filter[name] 参数
  const initialSearch = searchParams.get('q') ?? searchParams.get('filter[name]') ?? ''
  const initialCategory = parseCategoryParam(searchParams.get('category'))

  const {
    categories,
    items,
    isSampleData,
    fetchCategories,
    fetchItems,
    applySampleData,
    searchTerm,
    handleSearch,
    reorderItems,
  } = useNavStore()

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>(initialCategory)
  const [sortMode, setSortMode] = useState(false)

  const { currentTheme, customThemes } = useThemeStore()
  const themeColor = getCurrentThemeColor(currentTheme, customThemes)
  const { requireLogin, isAuthenticated } = useLoginTrigger()
  const isAdmin = useAuthStore(state => Boolean(state.user?.is_admin))
  const { t } = useTranslation()
  const canManage = isAdmin && !isSampleData

  const sortedItems = useMemo(() => sortItemsByCategory(items, categories), [items, categories])
  const filteredItems = useMemo(
    () => filterNavItems(sortedItems, selectedCategory, searchTerm),
    [sortedItems, selectedCategory, searchTerm]
  )
  const counts = useMemo(() => countItemsByCategory(items), [items])
  // 站点较多时在“全部”顶部展示最常访问的站点
  const frequentItems = useMemo(
    () => (items.length >= 6 ? getFrequentItems(items.filter(item => item.is_visible)) : []),
    [items]
  )
  // 只有选中具体分类、未搜索且有 2 个以上站点时才能排序
  const canSort = canManage && selectedCategory !== 'all' && !searchTerm && filteredItems.length > 1
  const isSorting = sortMode && canSort

  const initialLoadRef = useRef(false)
  const initialSearchRef = useRef(initialSearch)

  const loadData = useCallback(async () => {
    try {
      // 分类与导航项并行加载；分类切换与搜索均在前端完成，无需再次请求
      await Promise.all([fetchCategories(), fetchItems(undefined, isAdmin)])
      const { categories: loadedCategories, items: loadedItems } = useNavStore.getState()
      if (loadedCategories.length === 0 && loadedItems.length === 0) {
        applySampleData()
      }
      setLoadError(false)
    } catch (error) {
      console.error('获取导航数据失败:', error)
      // 加载失败不再误显示“暂无导航站点”，而是提示错误并允许重试
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [fetchCategories, fetchItems, applySampleData, isAdmin])

  useEffect(() => {
    if (initialLoadRef.current) return
    initialLoadRef.current = true

    handleSearch(initialSearchRef.current)
    void loadData()
  }, [loadData, handleSearch])

  const handleRetry = useCallback(() => {
    setLoading(true)
    void loadData()
  }, [loadData])

  // 将分类与搜索词同步到 URL（replace，避免污染历史记录），返回时可恢复
  const syncUrl = useCallback(
    (category: CategoryFilter, term: string) => {
      const params = new URLSearchParams()
      if (category !== 'all') params.set('category', String(category))
      if (term) params.set('q', term)
      const query = params.toString()
      router.replace(query ? `/nav?${query}` : '/nav', { scroll: false })
    },
    [router]
  )

  const handleCategoryClick = useCallback(
    (catId: CategoryFilter) => {
      setSelectedCategory(catId)
      setSortMode(false)
      if (searchTerm) handleSearch('')
      syncUrl(catId, '')
    },
    [handleSearch, searchTerm, syncUrl]
  )

  const onSearch = useCallback(
    (term: string) => {
      handleSearch(term)
      syncUrl(selectedCategory, term)
    },
    [handleSearch, selectedCategory, syncUrl]
  )

  // 回车直接打开第一个搜索结果
  const openFirstResult = useCallback(() => {
    const {
      items: currentItems,
      categories: currentCategories,
      searchTerm: term,
    } = useNavStore.getState()
    const first: NavItem | undefined = filterNavItems(
      sortItemsByCategory(currentItems, currentCategories),
      selectedCategory,
      term
    )[0]
    if (!first) return
    void useNavStore.getState().recordClick(first.id)
    if (first.is_new_window) {
      window.open(first.url, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = first.url
    }
  }, [selectedCategory])

  const handleReorder = useCallback(
    async (orderedIds: number[]) => {
      if (selectedCategory === 'all') return
      try {
        await reorderItems(selectedCategory, orderedIds)
      } catch {
        toast.error('保存排序失败，已恢复原顺序')
      }
    },
    [reorderItems, selectedCategory]
  )

  const addHref = selectedCategory === 'all' ? '/nav/add' : `/nav/add?category=${selectedCategory}`

  const handleAddNav = useCallback(() => {
    requireLogin(() => {
      router.push(addHref)
    })
  }, [requireLogin, router, addHref])

  const handleManageCategories = useCallback(() => {
    requireLogin(() => {
      router.push('/nav/categories')
    })
  }, [requireLogin, router])

  const selectedCategoryName =
    selectedCategory === 'all' ? null : categories.find(c => c.id === selectedCategory)?.name

  return (
    <PageContainer className="space-y-3">
      <div className="flex items-center gap-2">
        <SearchBar value={searchTerm} onSearch={onSearch} onSubmit={openFirstResult} />
        {isAdmin || !isAuthenticated ? (
          <>
            <Button
              onClick={handleAddNav}
              size="sm"
              variant="default"
              className="relative h-10 shrink-0 gap-1.5 px-3"
              disabled={!isAuthenticated}
              style={{
                backgroundColor: themeColor.color,
                color: '#fff',
                opacity: !isAuthenticated ? 0.6 : 1,
              }}
              aria-label={t('nav.add_nav', '添加导航')}
              title={isAuthenticated ? '添加导航' : '登录后可添加导航'}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">添加</span>
              {!isAuthenticated ? (
                <Lock className="absolute -top-1 -right-1 h-3 w-3 text-white" />
              ) : null}
            </Button>
            <Button
              onClick={handleManageCategories}
              size="sm"
              variant="outline"
              className="relative h-10 shrink-0 gap-1.5 px-3"
              disabled={!isAuthenticated}
              style={{ opacity: !isAuthenticated ? 0.6 : 1 }}
              aria-label={t('nav.manage_categories', '管理分类')}
              title={isAuthenticated ? '管理分类' : '登录后可管理分类'}
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">分类</span>
              {!isAuthenticated ? (
                <Lock className="text-muted-foreground absolute -top-1 -right-1 h-3 w-3" />
              ) : null}
            </Button>
          </>
        ) : null}
      </div>

      {isSampleData && !loading ? (
        <div className="bg-muted/40 text-muted-foreground flex items-center gap-2 rounded-lg px-3 py-2 text-xs">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1">当前展示的是示例导航，添加站点后会显示你自己的导航。</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        {categories.length > 0 ? (
          <CategoryTabs
            categories={categories}
            counts={counts}
            total={items.length}
            selectedCategory={searchTerm ? 'all' : selectedCategory}
            onSelect={handleCategoryClick}
            themeColor={themeColor}
          />
        ) : null}
        <div className="min-w-0 flex-1" aria-live="polite">
          {loading ? (
            <NavListSkeleton />
          ) : loadError && items.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-16 text-center"
              role="alert"
            >
              <p className="text-sm font-medium">导航加载失败</p>
              <p className="text-muted-foreground mt-1 text-xs">请检查网络连接后重试</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 h-9 gap-1.5"
                onClick={handleRetry}
              >
                <RotateCw className="h-4 w-4" />
                重试
              </Button>
            </div>
          ) : filteredItems.length > 0 ? (
            <>
              {selectedCategory === 'all' && !searchTerm ? (
                <FrequentNavItems items={frequentItems} />
              ) : null}
              {canSort ? (
                <div className="mb-2 flex min-h-9 items-center justify-between gap-2">
                  <p className="text-muted-foreground text-xs">
                    {isSorting
                      ? '拖动卡片调整顺序，触屏请长按后拖动'
                      : `${selectedCategoryName ?? ''} · ${filteredItems.length} 个站点`}
                  </p>
                  <Button
                    variant={isSorting ? 'default' : 'ghost'}
                    size="sm"
                    className="h-9 shrink-0 gap-1.5"
                    onClick={() => setSortMode(mode => !mode)}
                    aria-pressed={isSorting}
                  >
                    {isSorting ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <ArrowUpDown className="h-4 w-4" />
                    )}
                    {isSorting ? '完成' : '排序'}
                  </Button>
                </div>
              ) : null}
              {searchTerm ? (
                <p className="text-muted-foreground mb-2 text-xs">
                  找到 {filteredItems.length} 个结果
                  <span className="hidden sm:inline">，按回车打开第一个</span>
                </p>
              ) : null}
              {isSorting ? (
                <SortableNavGrid items={filteredItems} onReorder={ids => void handleReorder(ids)} />
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredItems.map(item => (
                    <NavCard
                      key={item.id}
                      item={item}
                      highlight={searchTerm}
                      canManage={canManage}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-16 text-center">
              <p className="text-muted-foreground text-sm font-medium">
                {searchTerm
                  ? `没有找到与“${searchTerm}”匹配的导航`
                  : selectedCategoryName
                    ? `“${selectedCategoryName}”下还没有站点`
                    : '暂无导航站点'}
              </p>
              {searchTerm ? (
                <Button variant="link" className="mt-2 h-auto p-0" onClick={() => onSearch('')}>
                  清除搜索
                </Button>
              ) : isAdmin ? (
                <Button
                  variant="link"
                  className="mt-2 h-auto p-0"
                  onClick={handleAddNav}
                  style={{ color: themeColor.color }}
                >
                  {selectedCategoryName ? '添加站点到此分类' : '添加第一个站点'}
                </Button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  )
}

export default function NavPage() {
  return (
    <Suspense fallback={null}>
      <NavContent />
    </Suspense>
  )
}
