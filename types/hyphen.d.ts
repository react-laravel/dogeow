declare module 'hyphen/en-us' {
  interface HyphenateOptions {
    debug?: boolean
    exceptions?: string[]
    hyphenChar?: string
    minWordLength?: number
  }

  export function hyphenateSync(text: string, options?: HyphenateOptions): string
  export function hyphenate(text: string, options?: HyphenateOptions): Promise<string>
}
