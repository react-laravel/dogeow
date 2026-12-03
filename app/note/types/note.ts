/**
 * Note 模块的类型定义
 */

export interface NoteTagSummary {
  id: number
  name: string
  color?: string | null
}

export interface NoteCategorySummary {
  id: number
  name: string
}

export interface Note {
  id: number
  title: string
  content: string
  content_markdown: string
  created_at: string
  updated_at: string
  is_draft: boolean
  /** 列表接口会预加载分类和标签 */
  category?: NoteCategorySummary | null
  tags?: NoteTagSummary[]
}

export interface NoteListResponse {
  notes: Note[]
}

export type NoteFormData = Pick<Note, 'title' | 'content' | 'is_draft'>
