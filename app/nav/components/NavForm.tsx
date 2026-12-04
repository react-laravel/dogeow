'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useNavStore } from '@/app/nav/stores/navStore'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Combobox } from '@/components/ui/combobox'
import { apiRequest } from '@/lib/api'
import { useTranslation } from '@/hooks/useTranslation'
import { NavItem } from '@/app/nav/types'
import { NavFavicon } from './NavFavicon'
import {
  NAV_ICON_MAX_LENGTH,
  NAV_NAME_MAX_LENGTH,
  cleanFetchedTitle,
  isHttpUrl,
  normalizeUrl,
} from '../utils/url'

type FormData = {
  nav_category_id: string
  name: string
  url: string
  is_visible: boolean
  is_new_window: boolean
  sort_order: number
  description?: string
  icon?: string
}

// Keep schema identity stable across language/store re-renders so RHF
// does not thrash the resolver (field values still live in RHF state).
const navItemSchema = z.object({
  nav_category_id: z.string().min(1, '请选择分类'),
  name: z
    .string()
    .trim()
    .min(1, '名称不能为空')
    .max(NAV_NAME_MAX_LENGTH, `名称不能超过${NAV_NAME_MAX_LENGTH}个字符`),
  url: z.string().min(1, 'URL不能为空').url('请输入有效的URL'),
  description: z.string().optional(),
  icon: z
    .string()
    .max(NAV_ICON_MAX_LENGTH, `图标地址不能超过${NAV_ICON_MAX_LENGTH}个字符`)
    .optional(),
  is_visible: z.boolean(),
  is_new_window: z.boolean(),
  sort_order: z.coerce.number().int().nonnegative(),
})

interface NavFormProps {
  item?: NavItem
  /** 新建时默认选中的分类（来自首页当前分类） */
  defaultCategoryId?: number
}

export function NavForm({ item, defaultCategoryId }: NavFormProps) {
  const router = useRouter()
  const { t } = useTranslation()
  const fetchAllCategories = useNavStore(state => state.fetchAllCategories)
  const allCategories = useNavStore(state => state.allCategories)
  const createItem = useNavStore(state => state.createItem)
  const updateItem = useNavStore(state => state.updateItem)
  const createCategory = useNavStore(state => state.createCategory)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const lastFetchedUrlRef = useRef(item?.url ?? '')
  const continueRef = useRef(false)

  const isEditMode = !!item

  const form = useForm<FormData>({
    resolver: zodResolver(navItemSchema),
    defaultValues: {
      nav_category_id:
        item?.nav_category_id.toString() ?? (defaultCategoryId ? String(defaultCategoryId) : ''),
      name: item?.name ?? '',
      url: item?.url ?? '',
      description: item?.description ?? '',
      icon: item?.icon ?? '',
      is_visible: item?.is_visible ?? true,
      is_new_window: item?.is_new_window ?? true,
      sort_order: item?.sort_order ?? 0,
    },
  })

  useEffect(() => {
    void fetchAllCategories()
  }, [fetchAllCategories])

  // 桌面端（精确指针）新建时直接聚焦网址输入框，粘贴即可；移动端不自动弹出键盘
  useEffect(() => {
    if (!isEditMode && window.matchMedia?.('(pointer: fine)').matches) {
      form.setFocus('url')
    }
  }, [form, isEditMode])

  // 只有一个分类时自动选中，省去一步
  useEffect(() => {
    if (!isEditMode && !form.getValues('nav_category_id') && allCategories.length === 1) {
      form.setValue('nav_category_id', String(allCategories[0].id))
    }
  }, [allCategories, form, isEditMode])

  const handleCreateCategory = async (categoryName: string) => {
    try {
      const newCategory = await createCategory({
        name: categoryName,
        is_visible: true,
        sort_order: allCategories.length,
      })
      form.setValue('nav_category_id', newCategory.id.toString(), { shouldValidate: true })
      toast.success(
        t('nav.toast.category_created', '已创建分类 "{name}"').replace('{name}', categoryName)
      )
    } catch (error) {
      toast.error(
        t('nav.toast.category_create_failed', '创建分类失败：') +
          (error instanceof Error ? error.message : t('common.unknown_error', '未知错误'))
      )
    }
  }

  /**
   * 获取网站标题与图标
   * @param silent 自动触发（失焦）时不弹出错误提示，且不覆盖已填写的名称
   */
  const fetchSiteInfo = async (silent = false) => {
    const url = normalizeUrl(form.getValues('url'))
    if (!url || !isHttpUrl(url)) {
      if (!silent) toast.error(t('nav.toast.url_required_first', '请先填写有效的网站地址'))
      return
    }
    form.setValue('url', url, { shouldValidate: true })
    lastFetchedUrlRef.current = url
    setFetching(true)
    try {
      const data = await apiRequest<{ title?: string; favicon?: string }>(
        `fetch-title?url=${encodeURIComponent(url)}`,
        'GET',
        undefined,
        { handleError: false }
      )
      const title = data.title ? cleanFetchedTitle(data.title) : ''
      if (title && (!silent || !form.getValues('name').trim())) {
        form.setValue('name', title, { shouldValidate: true })
      }
      // 超出后端字段长度的图标不保存，展示时会自动回退到站点 favicon.ico
      if (data.favicon && data.favicon.length <= NAV_ICON_MAX_LENGTH) {
        form.setValue('icon', data.favicon)
      }
      if (title && !silent) {
        toast.success(t('nav.toast.title_fetched', '已自动获取网站名称'))
      }
    } catch {
      if (!silent) toast.error(t('nav.toast.fetch_failed', '获取失败，请手动填写名称'))
    } finally {
      setFetching(false)
    }
  }

  const handleUrlBlur = () => {
    const url = normalizeUrl(form.getValues('url'))
    if (url !== form.getValues('url')) {
      form.setValue('url', url, { shouldValidate: true })
    }
    // 新建时名称为空则自动获取标题与图标
    if (
      !isEditMode &&
      isHttpUrl(url) &&
      url !== lastFetchedUrlRef.current &&
      !form.getValues('name').trim()
    ) {
      void fetchSiteInfo(true)
    }
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    const continueAdding = continueRef.current
    continueRef.current = false

    const toastId = toast.loading(
      isEditMode
        ? t('nav.toast.updating', '正在更新导航项...')
        : t('nav.toast.creating', '正在创建导航项...')
    )

    try {
      const navItemData = {
        ...data,
        name: data.name.trim(),
        icon: data.icon?.trim() || undefined,
        nav_category_id: Number(data.nav_category_id),
      }

      if (isEditMode) {
        await updateItem(item.id, navItemData)
        toast.success(t('nav.toast.updated', '导航项更新成功'), { id: toastId })
      } else {
        await createItem(navItemData)
        toast.success(t('nav.toast.created', '导航项创建成功'), { id: toastId })
      }

      if (continueAdding) {
        // 保留分类与打开方式，清空站点信息继续添加
        form.reset({
          ...form.getValues(),
          name: '',
          url: '',
          description: '',
          icon: '',
          sort_order: 0,
        })
        lastFetchedUrlRef.current = ''
        form.setFocus('url')
        return
      }

      router.push(`/nav?category=${navItemData.nav_category_id}`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t('nav.toast.error', '发生错误，请重试'),
        {
          id: toastId,
        }
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    // 提交前补全协议，用户直接回车提交时也能通过校验
    form.setValue('url', normalizeUrl(form.getValues('url')))
    return form.handleSubmit(onSubmit, () => {
      continueRef.current = false
    })(e)
  }

  const categoryOptions = (allCategories ?? [])
    .filter(category => category && typeof category === 'object' && category.id !== undefined)
    .map(category => ({
      value: category.id.toString(),
      label: category.name || t('nav.unnamed_category', '未命名分类'),
    }))

  const watchedIcon = form.watch('icon')
  const watchedName = form.watch('name')
  const watchedUrl = form.watch('url')

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('nav.form.url', '网站地址')}</FormLabel>
              <div className="flex items-center gap-2">
                <FormControl>
                  <Input
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="example.com"
                    className="h-10"
                    {...field}
                    onBlur={() => {
                      field.onBlur()
                      handleUrlBlur()
                    }}
                  />
                </FormControl>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 shrink-0 gap-1.5"
                  disabled={fetching}
                  onClick={() => void fetchSiteInfo(false)}
                >
                  {fetching ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>
                    {fetching
                      ? t('nav.form.fetching', '获取中...')
                      : t('nav.form.auto_fetch', '自动获取')}
                  </span>
                </Button>
              </div>
              {!isEditMode ? (
                <FormDescription>输入网址后会自动获取网站名称和图标</FormDescription>
              ) : null}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('nav.form.site_name', '网站名称')}</FormLabel>
              <div className="flex items-center gap-2">
                <div className="bg-muted flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border">
                  <NavFavicon
                    src={watchedIcon}
                    url={isHttpUrl(watchedUrl) ? watchedUrl : undefined}
                    name={watchedName || ''}
                    size={24}
                    className="h-6 w-6"
                  />
                </div>
                <FormControl>
                  <Input
                    className="h-10"
                    placeholder={
                      fetching
                        ? t('nav.form.fetching', '获取中...')
                        : t('nav.form.site_name_placeholder', '输入网站名称')
                    }
                    maxLength={NAV_NAME_MAX_LENGTH}
                    {...field}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="nav_category_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('form.category', '分类')}</FormLabel>
              <FormControl>
                <Combobox
                  options={categoryOptions}
                  value={field.value}
                  onChange={field.onChange}
                  onCreateOption={handleCreateCategory}
                  placeholder={t('nav.form.select_category', '选择分类')}
                  emptyText={t('nav.form.no_category', '没有找到分类')}
                  createText={t('nav.form.create_category', '创建分类')}
                  searchText={t('nav.form.search_category', '搜索分类...')}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('form.description', '描述')}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t('nav.form.description_placeholder', '网站简短描述 (选填)')}
                  className="resize-none"
                  rows={2}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="icon"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('nav.form.icon', '图标地址')}</FormLabel>
              <FormControl>
                <Input
                  type="url"
                  inputMode="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={t('nav.form.icon_placeholder', '选填，留空时使用站点 favicon')}
                  className="h-10"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="is_new_window"
            render={({ field }) => (
              <FormItem className="flex min-h-9 flex-row items-center justify-between gap-2">
                <FormLabel>{t('nav.form.new_window', '新窗口打开')}</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="is_visible"
            render={({ field }) => (
              <FormItem className="flex min-h-9 flex-row items-center justify-between gap-2">
                <FormLabel>{t('nav.form.visible', '显示')}</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sort_order"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>{t('nav.form.sort_order', '排序 (数字越小，排序越靠前)')}</FormLabel>
                <FormControl>
                  <Input type="number" inputMode="numeric" min="0" className="h-10" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* 主按钮放在 DOM 首位，保证回车提交走默认行为（不继续添加） */}
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <Button type="submit" className="h-11 flex-1" disabled={loading}>
            {loading
              ? isEditMode
                ? t('nav.form.updating', '更新中...')
                : t('nav.form.creating', '创建中...')
              : isEditMode
                ? t('nav.form.update', '更新导航项')
                : t('nav.form.create', '创建导航项')}
          </Button>
          {!isEditMode ? (
            <Button
              type="submit"
              variant="outline"
              className="h-11 flex-1"
              disabled={loading}
              onClick={() => {
                continueRef.current = true
              }}
            >
              {t('nav.form.save_and_continue', '保存并继续添加')}
            </Button>
          ) : null}
        </div>
      </form>
    </Form>
  )
}
