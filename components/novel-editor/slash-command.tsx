import {
  CheckSquare,
  Code,
  Heading1,
  Heading2,
  Heading3,
  ImageIcon,
  List,
  ListOrdered,
  Text,
  TextQuote,
  Twitter,
  Youtube,
} from 'lucide-react'
import { Command, createSuggestionItems, renderItems } from './runtime/suggestions'
import { uploadFn } from './image-upload'

export const suggestionItems = createSuggestionItems([
  {
    title: '正文',
    description: '普通段落文本',
    searchTerms: ['text', 'p', 'paragraph', 'zw'],
    icon: <Text size={18} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleNode('paragraph', 'paragraph').run()
    },
  },
  {
    title: '待办清单',
    description: '可勾选的任务列表',
    searchTerms: ['todo', 'task', 'list', 'check', 'checkbox', 'db'],
    icon: <CheckSquare size={18} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleTaskList().run()
    },
  },
  {
    title: '一级标题',
    description: '大号章节标题',
    searchTerms: ['h1', 'heading', 'title', 'big', 'large', 'bt'],
    icon: <Heading1 size={18} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setNode('heading', { level: 1 }).run()
    },
  },
  {
    title: '二级标题',
    description: '中号章节标题',
    searchTerms: ['h2', 'heading', 'subtitle', 'medium', 'bt'],
    icon: <Heading2 size={18} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setNode('heading', { level: 2 }).run()
    },
  },
  {
    title: '三级标题',
    description: '小号章节标题',
    searchTerms: ['h3', 'heading', 'subtitle', 'small', 'bt'],
    icon: <Heading3 size={18} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setNode('heading', { level: 3 }).run()
    },
  },
  {
    title: '无序列表',
    description: '圆点项目列表',
    searchTerms: ['bullet', 'list', 'unordered', 'point', 'lb'],
    icon: <List size={18} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBulletList().run()
    },
  },
  {
    title: '有序列表',
    description: '带编号的列表',
    searchTerms: ['numbered', 'list', 'ordered', 'lb'],
    icon: <ListOrdered size={18} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleOrderedList().run()
    },
  },
  {
    title: '引用',
    description: '引用一段文字',
    searchTerms: ['quote', 'blockquote', 'yy'],
    icon: <TextQuote size={18} />,
    command: ({ editor, range }) =>
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .toggleNode('paragraph', 'paragraph')
        .toggleBlockquote()
        .run(),
  },
  {
    title: '代码块',
    description: '插入代码片段',
    searchTerms: ['code', 'codeblock', 'dm'],
    icon: <Code size={18} />,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    title: '图片',
    description: '从设备上传图片',
    searchTerms: ['image', 'photo', 'picture', 'media', 'tp'],
    icon: <ImageIcon size={18} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).run()
      // upload image
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.onchange = async () => {
        if (input.files?.length) {
          const file = input.files[0]
          const pos = editor.view.state.selection.from
          uploadFn(file, editor.view, pos)
        }
      }
      input.click()
    },
  },
  {
    title: 'YouTube 视频',
    description: '嵌入 YouTube 视频',
    searchTerms: ['video', 'youtube', 'embed'],
    icon: <Youtube size={18} />,
    command: ({ editor, range }) => {
      const videoLink = prompt('请输入 YouTube 视频链接')
      //From https://regexr.com/3dj5t
      const ytregex = new RegExp(
        /^((?:https?:)?\/\/)?((?:www|m)\.)?((?:youtube\.com|youtu.be))(\/(?:[\w\-]+\?v=|embed\/|v\/)?)([\w\-]+)(\S+)?$/
      )

      if (videoLink && ytregex.test(videoLink)) {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setYoutubeVideo({
            src: videoLink!,
          })
          .run()
      } else {
        if (videoLink !== null) {
          alert('请输入有效的 YouTube 视频链接')
        }
      }
    },
  },
  {
    title: 'X / Twitter',
    description: '嵌入一条推文',
    searchTerms: ['twitter', 'embed'],
    icon: <Twitter size={18} />,
    command: ({ editor, range }) => {
      const tweetLink = prompt('请输入推文链接')
      const tweetRegex = new RegExp(
        /^https?:\/\/(www\.)?x\.com\/([a-zA-Z0-9_]{1,15})(\/status\/(\d+))?(\/\S*)?$/
      )

      if (tweetLink && tweetRegex.test(tweetLink)) {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setTweet({
            src: tweetLink!,
          })
          .run()
      } else {
        if (tweetLink !== null) {
          alert('请输入有效的推文链接')
        }
      }
    },
  },
])

export const slashCommand = Command.configure({
  suggestion: {
    items: ({ query }) =>
      suggestionItems.filter(item =>
        [item.title, ...(item.searchTerms ?? [])].some(term =>
          term.toLowerCase().includes(query.toLowerCase())
        )
      ),
    render: renderItems,
  },
})
