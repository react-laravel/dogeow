import { useState, useCallback, useEffect } from 'react'
import { FilterParams } from '@/app/thing/types'
import { useFilterPersistenceStore } from '@/app/thing/stores/filterPersistenceStore'
import { usePagination } from '@/hooks/usePagination'

interface UseThingFiltersReturn {
  filters: FilterParams
  updateFilters: (newFilters: Record<string, unknown>) => void
  clearFilters: () => void
  hasActiveFilters: () => boolean
  currentPage: number
  setCurrentPage: (page: number) => void
}

const NON_FILTER_KEYS = new Set([
  'page',
  'include_null_purchase_date',
  'include_null_expiry_date',
  'exclude_null_purchase_date',
  'exclude_null_expiry_date',
])

export function useThingFilters(): UseThingFiltersReturn {
  const {
    savedFilters,
    saveFilters,
    clearFilters: clearPersistedFilters,
  } = useFilterPersistenceStore()
  const [filters, setFilters] = useState<FilterParams>(savedFilters)
  const { currentPage, setPage: setCurrentPage, reset: resetPage } = usePagination(1)

  // 当持久化的筛选条件变化时，更新本地状态
  useEffect(() => {
    setFilters(savedFilters)
  }, [savedFilters])

  const updateFilters = useCallback(
    (newFilters: Record<string, unknown>) => {
      const updatedFilters = { ...filters, ...newFilters }
      setFilters(updatedFilters)
      // 保存到持久化 store
      saveFilters(updatedFilters)
    },
    [filters, saveFilters]
  )

  const clearFilters = useCallback(() => {
    setFilters({})
    resetPage()
    // 清除持久化的筛选条件
    clearPersistedFilters()
  }, [clearPersistedFilters, resetPage])

  const hasActiveFilters = useCallback(() => {
    const activeFilters = Object.entries(filters).filter(([key, value]) => {
      if (
        value === undefined ||
        value === null ||
        value === '' ||
        value === 'all' ||
        (Array.isArray(value) && value.length === 0) ||
        // 分页与仅前端使用的日期空值开关不影响结果集，不算激活的筛选
        NON_FILTER_KEYS.has(key)
      ) {
        return false
      }

      if (key === 'category_id' && (value === 'none' || value === '')) {
        return false
      }

      return true
    })

    return activeFilters.length > 0
  }, [filters])

  return {
    filters,
    updateFilters,
    clearFilters,
    hasActiveFilters,
    currentPage,
    setCurrentPage,
  }
}
