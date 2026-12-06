import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from 'react'
import { Icon } from '@iconify/react'
import contentCopy from '@iconify-icons/material-symbols/content-copy-outline'
import { useLocale } from '../../locale'
import { Button } from './button'

const labels = {
  ko: { copy: '복사', copied: '복사했습니다.', manual: '텍스트를 선택했습니다. 복사 단축키나 기기의 복사 메뉴를 사용하세요.' },
  en: { copy: 'Copy', copied: 'Copied.', manual: 'Text selected. Use your copy shortcut or the device’s Copy menu.' },
  ja: { copy: 'コピー', copied: 'コピーしました。', manual: 'テキストを選択しました。ショートカットまたは端末のコピーメニューを使ってください。' },
}

type CopyButtonProps = Pick<ComponentProps<'button'>, 'className' | 'disabled' | 'id'> & {
  text: string
  label?: string
  copiedLabel?: string
  manualLabel?: string
  variant?: 'default' | 'outline' | 'secondary'
  size?: 'default' | 'sm' | 'lg'
  'data-testid'?: string
  /** Reveal an existing field containing text for manual selection. */
  getFallbackField?: () => HTMLInputElement | HTMLTextAreaElement | null
}

export function CopyButton({ text, label, copiedLabel, manualLabel, getFallbackField, variant = 'outline', ...props }: CopyButtonProps) {
  const strings = labels[useLocale()]
  const request = useRef(0)
  const [result, setResult] = useState<'idle' | 'copied' | 'selected' | 'manual'>('idle')
  const field = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    setResult('idle')
    return () => { request.current++ }
  }, [text])

  useLayoutEffect(() => {
    if (result === 'manual') {
      field.current?.focus()
      field.current?.select()
    }
  }, [result])

  useEffect(() => {
    if (result !== 'copied') return
    const timeout = window.setTimeout(() => setResult('idle'), 3000)
    return () => window.clearTimeout(timeout)
  }, [result])

  async function copy() {
    const id = ++request.current
    setResult('idle')
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      if (id !== request.current) return
      const target = getFallbackField?.()
      if (target?.isConnected && target.value === text) {
        target.focus()
        target.select()
        setResult('selected')
      } else {
        setResult('manual')
        field.current?.focus()
        field.current?.select()
      }
      return
    }
    if (id === request.current) setResult('copied')
  }

  return <div className="grid min-w-0 max-w-full justify-items-end gap-1">
    <Button data-testid="copy-text-activate" {...props} variant={variant} onClick={copy}>
      <Icon icon={contentCopy} aria-hidden="true" />{label ?? strings.copy}
    </Button>
    <span role="status" aria-atomic="true" className="max-w-prose text-end text-sm text-muted-foreground empty:sr-only">
      {result === 'copied' ? copiedLabel ?? strings.copied : result !== 'idle' ? manualLabel ?? strings.manual : ''}
    </span>
    {result === 'manual' && <textarea ref={field} readOnly value={text} aria-label={label ?? strings.copy}
      data-testid="copy-text-select" rows={2} className="w-full min-w-0 rounded-md border bg-card p-2 text-sm" />}
  </div>
}
