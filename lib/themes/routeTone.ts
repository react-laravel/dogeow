export type RouteTone = 'pink' | 'sun' | 'mint' | 'sky' | 'grape'

/** 一级路由 → 模块色调。未列出的路由沿用强调色（--primary）。 */
const ROUTE_TONES: Record<string, RouteTone> = {
  thing: 'pink',
  file: 'sun',
  tool: 'mint',
  nav: 'sky',
  note: 'grape',
  todos: 'mint',
  word: 'sky',
  book: 'sun',
  ai: 'grape',
  dashboard: 'sky',
  about: 'pink',
}

export function getRouteTone(pathname: string | null): RouteTone | undefined {
  const segment = pathname?.split('/')[1]
  return segment ? ROUTE_TONES[segment] : undefined
}
