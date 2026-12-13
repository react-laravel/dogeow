import { hyphenateSync } from 'hyphen/en-us'

const SOFT_HYPHEN = '­'

/**
 * 按音节分割单词（美式断字规则），如 institute → in-sti-tute。
 * 短语中的每个单词分别分割；无法分割时原样返回。
 */
export function syllabify(text: string, separator = '-'): string {
  return hyphenateSync(text, { hyphenChar: SOFT_HYPHEN, minWordLength: 4 })
    .split(SOFT_HYPHEN)
    .join(separator)
}
