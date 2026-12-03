import { Markdown } from '@tiptap/markdown'

import {
  AIHighlight,
  CharacterCount,
  CodeBlockLowlight,
  Color,
  CustomKeymap,
  HighlightExtension,
  HorizontalRule,
  Mathematics,
  Placeholder,
  StarterKit,
  TaskItem,
  TaskList,
  TextStyle,
  TiptapImage,
  TiptapLink,
  TiptapUnderline,
  Twitter,
  UploadImagesPlugin,
  Youtube,
} from '@/components/novel-editor/runtime'

import { MarkdownCopyExtension } from './extensions/markdown-copy'

import { cx } from 'class-variance-authority'
import { common, createLowlight } from 'lowlight'

// TODO 我在这里用 cx 是为了让 tailwind 自动补全生效，如果有人能写个正则只捕获对象里的 class key 也可以
const aiHighlight = AIHighlight
// 你可以用自己的配置覆盖 placeholder
const placeholder = Placeholder.configure({
  placeholder: ({ node }) =>
    node.type.name === 'heading' ? '标题' : '输入 / 插入标题、列表、图片等，或直接开始写作…',
})
const tiptapLink = TiptapLink.configure({
  HTMLAttributes: {
    class: cx(
      'text-muted-foreground underline underline-offset-[3px] hover:text-primary transition-colors cursor-pointer'
    ),
  },
})

const tiptapImage = TiptapImage.extend({
  addProseMirrorPlugins() {
    return [
      ...(this.parent?.() ?? []),
      UploadImagesPlugin({
        imageClass: cx('opacity-40 rounded-lg border border-stone-200'),
      }),
    ]
  },
}).configure({
  allowBase64: true,
  resize: {
    enabled: true,
    directions: ['bottom-left', 'bottom-right'],
    alwaysPreserveAspectRatio: true,
  },
  HTMLAttributes: {
    alt: '笔记图片',
    class: cx('rounded-lg border border-muted'),
  },
})

const taskList = TaskList.configure({
  HTMLAttributes: {
    class: cx('pl-2'),
  },
})
const taskItem = TaskItem.configure({
  HTMLAttributes: {
    class: cx('flex gap-2 items-start'),
  },
  nested: true,
})

const horizontalRule = HorizontalRule.configure({
  HTMLAttributes: {
    class: cx('mt-4 mb-6 border-t border-muted-foreground'),
  },
})

const starterKit = StarterKit.configure({
  link: false,
  underline: false,
  bulletList: {
    HTMLAttributes: {
      class: cx('list-disc list-outside leading-3 -mt-2'),
    },
  },
  orderedList: {
    HTMLAttributes: {
      class: cx('list-decimal list-outside leading-3 -mt-2'),
    },
  },
  listItem: {
    HTMLAttributes: {
      class: cx('leading-normal -mb-2'),
    },
  },
  blockquote: {
    HTMLAttributes: {
      class: cx('border-l-4 border-primary px-2'),
    },
  },
  codeBlock: false, // 禁用内置的 codeBlock，使用 codeBlockLowlight 替代
  code: {
    HTMLAttributes: {
      class: cx('rounded-md bg-muted  px-1.5 py-1 font-mono font-medium'),
      spellcheck: 'false',
    },
  },
  horizontalRule: false,
  dropcursor: {
    color: '#DBEAFE',
    width: 4,
  },
  gapcursor: false,
})

const codeBlockLowlight = CodeBlockLowlight.configure({
  // 配置 lowlight：common / all / 也可以用 highlightJS，如果只需要指定某些语言语法
  // common：包含 37 种常用语言语法，大多数场景够用
  lowlight: createLowlight(common),
  HTMLAttributes: {
    class: cx(
      'rounded-md bg-muted text-muted-foreground border font-mono font-medium px-4 py-3 -mx-4 my-2'
    ),
  },
})

const youtube = Youtube.configure({
  HTMLAttributes: {
    class: cx('rounded-lg border border-muted'),
  },
  inline: false,
})

const twitter = Twitter.configure({
  HTMLAttributes: {
    class: cx(''),
  },
  inline: false,
})

const mathematics = Mathematics.configure({
  HTMLAttributes: {
    class: cx('text-foreground rounded p-1 hover:bg-accent cursor-pointer'),
  },
  katexOptions: {
    throwOnError: false,
  },
})

const characterCount = CharacterCount.configure()

const markdownExtension = Markdown

export const defaultExtensions = [
  starterKit,
  placeholder,
  tiptapLink,
  tiptapImage,
  taskList,
  taskItem,
  horizontalRule,
  aiHighlight,
  codeBlockLowlight,
  youtube,
  twitter,
  mathematics,
  characterCount,
  TiptapUnderline,
  markdownExtension,
  HighlightExtension.configure({ multicolor: true }),
  TextStyle,
  Color,
  CustomKeymap,
  MarkdownCopyExtension,
]
