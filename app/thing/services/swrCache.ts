import { mutate } from 'swr'

export const THING_CALENDAR_ITEMS_KEY = 'thing-calendar-items'

/** Invalidate thing lists and the calendar's paginated results. */
export const refreshItemLists = (): Promise<unknown[]> =>
  mutate(key =>
    typeof key === 'string'
      ? key.startsWith('/things/items')
      : Array.isArray(key) && key[0] === THING_CALENDAR_ITEMS_KEY
  )

/** Invalidate thing categories cache. */
export const refreshCategories = (): Promise<unknown> => mutate('/things/categories')
