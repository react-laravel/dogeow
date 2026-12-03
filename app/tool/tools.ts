import { ComponentType } from 'react'
import { Clock, FileDiff, Globe, ImageIcon, type LucideIcon } from 'lucide-react'

type AnyComponent = ComponentType<any>
import TimeConverter from './components/TimeConverter'
import WorldClock from './components/WorldClock'
import Base64Image from './components/Base64Image'
import TextDiff from './components/TextDiff'
import ToolPlaceholder from './components/ToolPlaceholder'

// 工具类别定义
export type ToolCategory = '日期时间' | '文本处理' | '编码转换' | '开发辅助' | '其他'

// 工具接口定义
export interface Tool {
  id: string
  title: string
  description: string
  component: AnyComponent
  category: ToolCategory
  tags: string[]
  icon?: LucideIcon
  route?: string // 添加路由字段
}

// 所有工具列表
export const tools: Tool[] = [
  {
    id: 'time-converter',
    icon: Clock,
    title: '时间转换器',
    description: '时间戳与日期时间相互转换',
    component: TimeConverter,
    category: '日期时间',
    tags: ['时间戳', '日期', '转换'],
  },
  {
    id: 'world-clock',
    icon: Globe,
    title: '世界时钟',
    description: '查看多个城市的当前时间',
    component: WorldClock,
    category: '日期时间',
    tags: ['时区', '城市', '时间'],
  },
  {
    id: 'text-diff',
    icon: FileDiff,
    title: '文本对比',
    description: '左右对比两段文本，高亮删除（红）与新增（绿）',
    component: TextDiff,
    category: '文本处理',
    tags: ['文本', '对比', 'diff', '差异'],
  },
  {
    id: 'base64-image',
    icon: ImageIcon,
    title: '图片 Base64',
    description: '拖放文件生成 Base64，或粘贴 Base64 生成图片，可复制',
    component: Base64Image,
    category: '编码转换',
    tags: ['Base64', '图片', '编码', '解码'],
  },
]

// 获取工具类别列表
export const getCategories = (): ToolCategory[] => {
  return [...new Set(tools.map(tool => tool.category))] as ToolCategory[]
}

// 根据ID获取工具
export const getToolById = (id: string): Tool | undefined => {
  return tools.find(tool => tool.id === id)
}

// 根据类别获取工具
export const getToolsByCategory = (category: ToolCategory): Tool[] => {
  return tools.filter(tool => tool.category === category)
}

// 搜索工具
export const searchTools = (query: string): Tool[] => {
  const lowerQuery = query.toLowerCase()
  return tools.filter(
    tool =>
      tool.title.toLowerCase().includes(lowerQuery) ||
      tool.description.toLowerCase().includes(lowerQuery) ||
      tool.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  )
}

// 默认工具
export const DEFAULT_TOOL_ID = 'time-converter'

// 记住上次使用的工具
export const LAST_TOOL_STORAGE_KEY = 'tool:last-used'

export const isValidToolId = (id: string | null | undefined): id is string =>
  Boolean(id && tools.some(tool => tool.id === id))

export const loadLastToolId = (): string | null => {
  try {
    const saved = window.localStorage.getItem(LAST_TOOL_STORAGE_KEY)
    return isValidToolId(saved) ? saved : null
  } catch {
    return null
  }
}

export const saveLastToolId = (id: string): void => {
  try {
    window.localStorage.setItem(LAST_TOOL_STORAGE_KEY, id)
  } catch {
    // 隐私模式等场景下 localStorage 不可用，忽略
  }
}

/** 初始工具：URL ?tool= 优先，其次上次使用的工具，最后默认工具 */
export const resolveInitialToolId = (fromUrl: string | null): string => {
  if (isValidToolId(fromUrl)) return fromUrl
  return loadLastToolId() ?? DEFAULT_TOOL_ID
}
