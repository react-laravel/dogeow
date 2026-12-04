/** 0 无，1 低，2 中，3 高 */
export type TodoPriority = 0 | 1 | 2 | 3

export interface TodoTask {
  id: number
  todo_list_id: number
  title: string
  is_completed: boolean
  /** 截止日期 YYYY-MM-DD */
  due_date: string | null
  priority: TodoPriority
  position: number
  created_at: string
  updated_at: string
}

export interface TodoList {
  id: number
  user_id: number
  name: string
  description: string | null
  position: number
  created_at: string
  updated_at: string
  tasks?: TodoTask[]
}
