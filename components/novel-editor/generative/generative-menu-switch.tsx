import { EditorBubble, removeAIHighlight, useEditor } from '@/components/novel-editor/runtime'
import { Fragment, type ReactNode, useEffect } from 'react'
import { Button } from '../ui/button'
import Magic from '../ui/icons/magic'
import { AISelector } from './ai-selector'

interface GenerativeMenuSwitchProps {
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
}
const GenerativeMenuSwitch = ({ children, open, onOpenChange }: GenerativeMenuSwitchProps) => {
  const { editor } = useEditor()

  useEffect(() => {
    if (!open && editor) {
      removeAIHighlight(editor)
    }
  }, [open, editor])
  return (
    <EditorBubble
      options={{
        placement: open ? 'bottom-start' : 'top',
        shift: { padding: 12 },
        onHide: () => {
          onOpenChange(false)
          if (editor) {
            removeAIHighlight(editor)
          }
        },
      }}
      className="border-muted bg-background flex w-fit max-w-[calc(100vw-1.5rem)] overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-md border shadow-xl [scrollbar-width:none]"
    >
      {open && <AISelector open={open} onOpenChange={onOpenChange} />}
      {!open && (
        <Fragment>
          <Button
            className="shrink-0 gap-1 rounded-none text-purple-500"
            variant="ghost"
            onClick={() => onOpenChange(true)}
            size="sm"
            aria-label="AI 助手"
          >
            <Magic className="h-5 w-5" />
            <span className="hidden sm:inline">AI</span>
          </Button>
          {children}
        </Fragment>
      )}
    </EditorBubble>
  )
}

export default GenerativeMenuSwitch
