import { useState, useEffect, useCallback, startTransition, useRef } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import useAuthStore from '@/stores/authStore'
import { canUseAi } from '@/lib/ai/access'
import { useItemStore } from '../../../stores/itemStore'
import { recognizeItemImage } from '../../../utils/recognizeItemImage'
import ImageUploader from '../../ImageUploader'
import { ImageUploadHeader } from '../../ImageUploadHeader'
import { useRemoveBgPreference } from '../../../hooks/useRemoveBgPreference'
import LocationComboboxSelectSimple from '../../LocationComboboxSelectSimple'
import CategoryTreeSelect, { CategorySelection } from '../../CategoryTreeSelect'
import { NameInput } from '../../forms/components/NameInput'
import { TagsSection } from '../../forms/components/TagsSection'
import { LocationSection } from '../../forms/components/LocationSection'
import { QuantityDialog } from '../../forms/components/QuantityDialog'
import { useFormValue } from '../../forms/hooks/useFormValue'
import { useLocationData } from '../../forms/hooks/useLocationData'
import { updateLocationPath, handleLocationSelectLogic } from '../../forms/utils/locationHelpers'
import type { ItemFormData, Category, Tag, UploadedImage } from '../../../types'
import type { LocationSelection } from '../../LocationComboboxSelectSimple'
import type { LocationType, ItemFormSchemaType } from '../../forms/formConstants'

type FormDataType = ItemFormSchemaType

const primaryKey = (image?: UploadedImage) => image?.id ?? image?.path ?? image?.url

interface UnifiedBasicInfoFormProps {
  formMethods?: UseFormReturn<FormDataType>
  formData?: ItemFormData
  setFormData?: React.Dispatch<React.SetStateAction<ItemFormData>>
  tags: Tag[]
  selectedTags: string[]
  setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>
  setCreateTagDialogOpen: React.Dispatch<React.SetStateAction<boolean>>
  categories: Category[]
  uploadedImages: UploadedImage[]
  setUploadedImages: React.Dispatch<React.SetStateAction<UploadedImage[]>>
  watchAreaId?: string
  watchRoomId?: string
  watchSpotId?: string
  locationPath?: string
  selectedLocation?: LocationSelection
  onLocationSelect?: (type: LocationType, id: number) => void
  embedded?: boolean
}

export default function UnifiedBasicInfoForm({
  formMethods,
  formData,
  setFormData,
  tags,
  selectedTags,
  setSelectedTags,
  setCreateTagDialogOpen,
  categories,
  uploadedImages,
  setUploadedImages,
  watchAreaId,
  watchRoomId,
  watchSpotId,
  locationPath,
  selectedLocation,
  onLocationSelect,
  embedded = false,
}: UnifiedBasicInfoFormProps) {
  const isCreateMode = !!formMethods
  const isEditMode = !!formData && !!setFormData
  const canRecognize = useAuthStore(state => canUseAi(state.user)) && isCreateMode
  const [autoRecognize, setAutoRecognize] = useState(true)
  const [recognitionFile, setRecognitionFile] = useState<File | null>(null)
  const [recognition, setRecognition] = useState<{ pending: boolean; message: string } | null>(null)
  const recognitionRequest = useRef<AbortController | null>(null)
  const recognitionImageKey = useRef<ReturnType<typeof primaryKey>>(undefined)

  useEffect(() => () => recognitionRequest.current?.abort(), [])

  const { getCurrentValue, setCurrentValue } = useFormValue({
    isCreateMode,
    isEditMode,
    formMethods,
    formData,
    setFormData,
  })

  const { areas, rooms, spots, loadRooms, loadSpots } = useLocationData(isCreateMode)

  const [internalLocationPath, setInternalLocationPath] = useState<string>('')
  const [internalSelectedLocation, setInternalSelectedLocation] =
    useState<LocationSelection>(undefined)
  const { removeBgEnabled, setRemoveBgEnabled } = useRemoveBgPreference()

  const [quantityDialogOpen, setQuantityDialogOpen] = useState(false)
  const [tempQuantity, setTempQuantity] = useState(1)

  const [selectedCategory, setSelectedCategory] = useState<CategorySelection>(undefined)

  const toggleTag = useCallback(
    (tagId: string) => {
      setSelectedTags(prev => {
        const newTags = prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
        return newTags
      })
    },
    [setSelectedTags]
  )

  const handleCategorySelect = useCallback(
    (type: 'parent' | 'child', id: number | null) => {
      setSelectedCategory(id === null ? undefined : { type, id })
      const value = id === null ? '' : String(id)
      if (formMethods) {
        formMethods.setValue('category_id', value, { shouldDirty: true, shouldTouch: true })
      } else {
        setCurrentValue('category_id', value)
      }
    },
    [formMethods, setCurrentValue]
  )

  const recognizePrimary = async (file: File) => {
    if (!formMethods) return
    recognitionRequest.current?.abort()
    const controller = new AbortController()
    recognitionRequest.current = controller
    setRecognition({ pending: true, message: '正在识别主图…' })
    try {
      const result = await recognizeItemImage(
        file,
        useItemStore.getState().categories,
        controller.signal
      )
      if (controller.signal.aborted) return

      const filled = []
      for (const field of ['name', 'description'] as const) {
        if (
          result[field] &&
          !formMethods.getValues(field).trim() &&
          !formMethods.getFieldState(field).isTouched
        ) {
          formMethods.setValue(field, result[field], { shouldDirty: true, shouldValidate: true })
          filled.push(field === 'name' ? '名称' : '描述')
        }
      }
      const category = useItemStore.getState().categories.find(cat => cat.id === result.categoryId)
      if (
        category &&
        !formMethods.getValues('category_id') &&
        !formMethods.getFieldState('category_id').isTouched
      ) {
        const type = category.parent_id ? 'child' : 'parent'
        setSelectedCategory({ type, id: category.id })
        formMethods.setValue('category_id', String(category.id), { shouldDirty: true })
        filled.push('分类')
      }
      setRecognition({
        pending: false,
        message: filled.length ? `已预填${filled.join('、')}，请确认后保存` : '没有可预填的内容',
      })
    } catch (error) {
      if (!controller.signal.aborted) {
        setRecognition({
          pending: false,
          message: error instanceof Error ? error.message : '图片识别失败，请重试',
        })
      }
    }
  }

  const handleImagesChange = (images: UploadedImage[]) => {
    if (
      recognitionImageKey.current !== undefined &&
      primaryKey(images[0]) !== recognitionImageKey.current
    ) {
      recognitionRequest.current?.abort()
      recognitionImageKey.current = undefined
      setRecognitionFile(null)
      setRecognition(null)
    }
    setUploadedImages(images)
  }

  const handlePrimaryImageUploaded = (file: File, image: UploadedImage) => {
    recognitionImageKey.current = primaryKey(image)
    setRecognitionFile(file)
    if (autoRecognize) void recognizePrimary(file)
  }

  useEffect(() => {
    const categoryId = getCurrentValue('category_id')
    startTransition(() => {
      if (categoryId && categoryId !== '') {
        const category = categories.find(cat => cat.id.toString() === categoryId)
        if (category) {
          setSelectedCategory({
            type: category.parent_id ? 'child' : 'parent',
            id: category.id,
          })
        }
      } else {
        setSelectedCategory(undefined)
      }
    })
  }, [formMethods, formData, categories, getCurrentValue])

  const handleLocationSelect = useCallback(
    async (type: LocationType, id: number, fullPath?: string) => {
      if (isCreateMode) {
        await handleLocationSelectLogic(
          type,
          id,
          fullPath,
          rooms,
          spots,
          getCurrentValue,
          setCurrentValue,
          loadSpots
        )

        if (id === 0 || !fullPath) {
          setInternalSelectedLocation(undefined)
          setInternalLocationPath('')
        } else {
          setInternalSelectedLocation({ type, id })
          setInternalLocationPath(fullPath ?? '')
        }
      } else if (isEditMode && onLocationSelect) {
        if (id === 0) {
          return
        }
        onLocationSelect(type, id)
      }
    },
    [
      isCreateMode,
      isEditMode,
      rooms,
      spots,
      getCurrentValue,
      setCurrentValue,
      loadSpots,
      onLocationSelect,
    ]
  )

  const updateLocationPathInternal = useCallback(
    (areaId?: string, roomId?: string, spotId?: string) => {
      if (!isCreateMode) return

      const { path, selectedLocation } = updateLocationPath(
        areaId,
        roomId,
        spotId,
        areas,
        rooms,
        spots
      )
      setInternalLocationPath(path)
      setInternalSelectedLocation(selectedLocation)
    },
    [areas, rooms, spots, isCreateMode]
  )

  useEffect(() => {
    if (isCreateMode && watchAreaId) {
      loadRooms(watchAreaId)
    }
  }, [watchAreaId, isCreateMode, loadRooms])

  useEffect(() => {
    if (isCreateMode && watchRoomId) {
      loadSpots(watchRoomId)
    }
  }, [watchRoomId, isCreateMode, loadSpots])

  useEffect(() => {
    if (
      isCreateMode &&
      watchAreaId !== undefined &&
      watchRoomId !== undefined &&
      watchSpotId !== undefined
    ) {
      startTransition(() => {
        updateLocationPathInternal(watchAreaId, watchRoomId, watchSpotId)
      })
    }
  }, [watchAreaId, watchRoomId, watchSpotId, updateLocationPathInternal, isCreateMode])

  const handleQuantityClick = useCallback(() => {
    const currentQuantity = (getCurrentValue('quantity') as number) || 1
    setTempQuantity(currentQuantity)
    setQuantityDialogOpen(true)
  }, [getCurrentValue])

  const handleQuantityConfirm = useCallback(() => {
    setCurrentValue('quantity', tempQuantity)
    setQuantityDialogOpen(false)
  }, [setCurrentValue, tempQuantity])

  const currentLocationPath = isCreateMode ? internalLocationPath : locationPath
  const currentSelectedLocation = isCreateMode ? internalSelectedLocation : selectedLocation

  const formFields = (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">名称</Label>
        <div className="flex items-center gap-2">
          <NameInput
            isCreateMode={isCreateMode}
            isEditMode={isEditMode}
            formMethods={formMethods}
            formData={formData}
            setFormData={setFormData}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 px-3 text-sm font-medium"
            onClick={handleQuantityClick}
            aria-label={`数量 ${(getCurrentValue('quantity') as number) || 1}，点击修改`}
            title="修改数量"
          >
            ×{(getCurrentValue('quantity') as number) || 1}
          </Button>
        </div>
        {isCreateMode && formMethods?.formState.errors.name && (
          <p className="text-sm text-red-500">{formMethods.formState.errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category_id">分类</Label>
        <CategoryTreeSelect onSelect={handleCategorySelect} selectedCategory={selectedCategory} />
      </div>

      <div className="space-y-2">
        <ImageUploadHeader
          removeBgEnabled={removeBgEnabled}
          onRemoveBgChange={setRemoveBgEnabled}
        />
        {canRecognize && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <Switch
              id="thing-auto-recognize"
              checked={autoRecognize}
              onCheckedChange={setAutoRecognize}
            />
            <Label htmlFor="thing-auto-recognize">上传主图时发送缩略图给 Google 识别</Label>
            {recognitionFile && !recognition?.pending && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void recognizePrimary(recognitionFile)}
              >
                {recognition ? '重新识别' : '识别主图'}
              </Button>
            )}
          </div>
        )}
        <ImageUploader
          onImagesChange={canRecognize ? handleImagesChange : setUploadedImages}
          existingImages={uploadedImages}
          maxImages={10}
          removeBgEnabled={removeBgEnabled}
          onRemoveBgChange={setRemoveBgEnabled}
          showRemoveBgToggle={false}
          onPrimaryImageUploaded={canRecognize ? handlePrimaryImageUploaded : undefined}
        />
        {canRecognize && recognition && (
          <p role="status" className="text-muted-foreground text-sm">
            {recognition.message}
          </p>
        )}
      </div>

      <TagsSection
        tags={tags}
        selectedTags={selectedTags}
        onToggleTag={toggleTag}
        onCreateTag={() => setCreateTagDialogOpen(true)}
      />

      <LocationSection
        locationPath={currentLocationPath}
        selectedLocation={currentSelectedLocation}
        onLocationSelect={handleLocationSelect}
        getCurrentValue={getCurrentValue}
        isCreateMode={isCreateMode}
      />
    </div>
  )

  return (
    <>
      {embedded ? (
        formFields
      ) : (
        <Card>
          <CardContent className="space-y-6 pt-6">{formFields}</CardContent>
        </Card>
      )}

      <QuantityDialog
        open={quantityDialogOpen}
        onOpenChange={setQuantityDialogOpen}
        quantity={tempQuantity}
        onQuantityChange={setTempQuantity}
        onConfirm={handleQuantityConfirm}
      />
    </>
  )
}
