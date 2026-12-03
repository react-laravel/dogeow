/** Split volume-book chapter text the same way the reader narrates it. */
export function splitVolumeParagraphs(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split(/\n{2,}/)
    .filter(Boolean)
}

export function isNarratableParagraph(text: string): boolean {
  return text.trim().length > 0
}

export interface VolumeParagraphDisplay {
  /** Text to render, with source indentation removed (CSS indents instead). */
  text: string
  /** Characters stripped from the start; narration offsets must be shifted by this. */
  offset: number
}

const LEADING_SPACE = /^[\s　]+/

function normalizeTitle(text: string): string {
  return text.replace(/[\s　]+/g, '')
}

/**
 * How a paragraph is shown in the reader, or null when it should not be rendered:
 * whitespace-only spacer lines, and a first line that only repeats the chapter heading.
 * Paragraph indexes are untouched so bookmarks and AI narration stay aligned.
 */
export function getVolumeParagraphDisplay(
  paragraph: string,
  index: number,
  chapterTitle?: string
): VolumeParagraphDisplay | null {
  if (!isNarratableParagraph(paragraph)) return null
  if (index === 0 && chapterTitle && normalizeTitle(paragraph) === normalizeTitle(chapterTitle)) {
    return null
  }
  const offset = paragraph.match(LEADING_SPACE)?.[0].length ?? 0
  return { text: paragraph.slice(offset).trimEnd(), offset }
}
