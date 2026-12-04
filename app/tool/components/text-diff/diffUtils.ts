import { diffLines, diffWords } from 'diff'

/** 中英文之间自动加空格，便于阅读与 diff */
export function keepSpace(str: string): string {
  return str.replace(
    /(?<=[a-zA-Z0-9])(?=[\u4e00-\u9fa5])|(?<=[\u4e00-\u9fa5])(?=[a-zA-Z0-9])/g,
    ' '
  )
}

/**
 * 分行对比的一行：
 * - same：两侧相同
 * - change：左侧被删除、右侧新增（同一位置的修改，左右对齐）
 * - remove / add：只有一侧有内容
 */
export type DiffLine = {
  left: string | null
  right: string | null
  type: 'remove' | 'add' | 'same' | 'change'
}

function splitChangeLines(value: string): string[] {
  if (value === '') return []
  return (value.endsWith('\n') ? value.slice(0, -1) : value).split('\n')
}

// 统一结尾换行，避免仅因最后一行有无换行而被判为修改
const withTrailingNewline = (text: string) => (text && !text.endsWith('\n') ? `${text}\n` : text)

export function buildSplitLines(
  oldText: string,
  newText: string,
  options: { ignoreWhitespace?: boolean } = {}
): DiffLine[] {
  const changes = diffLines(withTrailingNewline(oldText), withTrailingNewline(newText), {
    ignoreWhitespace: options.ignoreWhitespace ?? false,
  })
  const lines: DiffLine[] = []

  for (let c = 0; c < changes.length; c++) {
    const change = changes[c]
    const parts = splitChangeLines(change.value)

    if (change.removed) {
      // 删除块后紧跟新增块时，按行配对，让修改前后左右对齐
      const next = changes[c + 1]
      const added = next?.added ? splitChangeLines(next.value) : []
      if (next?.added) c++
      const max = Math.max(parts.length, added.length)
      for (let i = 0; i < max; i++) {
        const left = parts[i] ?? null
        const right = added[i] ?? null
        lines.push({
          left,
          right,
          type: left !== null && right !== null ? 'change' : left !== null ? 'remove' : 'add',
        })
      }
    } else if (change.added) {
      for (const line of parts) lines.push({ left: null, right: line, type: 'add' })
    } else {
      for (const line of parts) lines.push({ left: line, right: line, type: 'same' })
    }
  }

  return lines
}

export type InlineDiffPart = { value: string; type: 'remove' | 'add' | 'same' }
export type InlineDiffLine = { parts: InlineDiffPart[]; lineNum: number }

export function buildInlineLines(oldText: string, newText: string): InlineDiffLine[] {
  const oldLines = oldText.split('\n')
  const newLines = newText.split('\n')
  const result: InlineDiffLine[] = []

  const maxLen = Math.max(oldLines.length, newLines.length)
  for (let i = 0; i < maxLen; i++) {
    const oldLine = oldLines[i] ?? ''
    const newLine = newLines[i] ?? ''

    if (oldLine === newLine) {
      result.push({ parts: [{ value: oldLine, type: 'same' }], lineNum: i + 1 })
    } else {
      const changes = diffWords(oldLine, newLine)
      const parts: InlineDiffPart[] = changes.map(c => ({
        value: c.value,
        type: c.added ? 'add' : c.removed ? 'remove' : 'same',
      }))
      result.push({ parts, lineNum: i + 1 })
    }
  }

  return result
}

/** 统计新增 / 删除的行数 */
export function countDiffStats(lines: DiffLine[]): { added: number; removed: number } {
  let added = 0
  let removed = 0
  for (const line of lines) {
    if (line.type === 'add' || line.type === 'change') added++
    if (line.type === 'remove' || line.type === 'change') removed++
  }
  return { added, removed }
}
