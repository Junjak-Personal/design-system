import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@iconify/react'
import check from '@iconify-icons/material-symbols/check-circle-outline'
import close from '@iconify-icons/material-symbols/close'
import error from '@iconify-icons/material-symbols/error-outline'
import info from '@iconify-icons/material-symbols/info-outline'
import warning from '@iconify-icons/material-symbols/warning-outline'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Spinner } from '../ui/spinner'
import type { NoticeAction } from './inline-notice'
import { useAutoDismiss } from './use-auto-dismiss'

const icons = {
  success: { icon: check, color: 'text-success' },
  info: { icon: info, color: 'text-info' },
  warning: { icon: warning, color: 'text-warning' },
  error: { icon: error, color: 'text-danger' },
}

export type MessageType = keyof typeof icons | 'loading'
export type MessageOptions = { type?: MessageType; durationMs?: number }
type NotificationContent = { title: string; content?: string } & ({ action: NoticeAction; durationMs?: never } | { action?: never; durationMs?: number })

export type NotificationOptions = NotificationContent & { type?: keyof typeof icons }

type FeedbackEntry =
  | { kind: 'message'; content: string; options: MessageOptions }
  | { kind: 'notification'; options: NotificationOptions }

type VisibleEntry = FeedbackEntry & { id: number; revision: number; origin: HTMLElement | null }

function createFeedbackApi(add: (entry: FeedbackEntry) => number, remove: (id: number) => void,
  replace: (id: number, entry: FeedbackEntry) => void, clear: (kind: FeedbackEntry['kind']) => void) {
  function message(content: string, options: MessageOptions = {}) {
    const id = add({ kind: 'message', content, options })
    return {
      destroy: () => remove(id),
      update: (next: string, settings: MessageOptions = {}) => replace(id, { kind: 'message', content: next, options: settings }),
    }
  }
  function notification(options: NotificationOptions) {
    const id = add({ kind: 'notification', options })
    return {
      destroy: () => remove(id),
      update: (next: NotificationOptions) => replace(id, { kind: 'notification', options: next }),
    }
  }
  const typed = (type: MessageType) => (content: string, options?: Omit<MessageOptions, 'type'>) => message(content, { ...options, type })
  const card = (type: keyof typeof icons) => (options: NotificationContent) => notification({ ...options, type })
  return {
    message: { create: message, info: typed('info'), success: typed('success'), warning: typed('warning'),
      error: typed('error'), loading: typed('loading'), destroyAll: () => clear('message') },
    notification: { create: notification, info: card('info'), success: card('success'), warning: card('warning'), error: card('error'),
      destroyAll: () => clear('notification') },
  }
}

const FeedbackContext = createContext<ReturnType<typeof createFeedbackApi> | null>(null)
function useFeedback() {
  const context = useContext(FeedbackContext)
  if (!context) throw new Error('Wrap this component in <FeedbackProvider> to use feedback hooks.')
  return context
}
export function useMessage() { return useFeedback().message }
export function useNotification() { return useFeedback().notification }

const dismissText = { ko: '닫기', en: 'Dismiss', ja: '閉じる' }

function FeedbackItem({ entry, remove }: { entry: VisibleEntry; remove: () => void }) {
  const label = dismissText[useLocale()]
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const element = useRef<HTMLDivElement>(null)
  const type = entry.options.type ?? 'info'
  const title = entry.kind === 'message' ? entry.content : entry.options.title
  const detail = entry.kind === 'notification' ? entry.options.content : undefined
  const action = entry.kind === 'notification' ? entry.options.action : undefined
  const duration = entry.options.durationMs ?? (entry.kind === 'message' && type !== 'loading' ? 4000 : 0)
  useAutoDismiss(entry.revision, duration, hovered || focused || !!action, remove)
  function dismiss() {
    if (element.current?.contains(document.activeElement) && entry.origin?.isConnected) entry.origin.focus({ preventScroll: true })
    remove()
  }
  return <div ref={element} data-feedback-type={type} className="pointer-events-auto flex min-w-0 max-w-full items-start gap-2.5 rounded-lg border bg-card p-3 text-card-foreground shadow-md"
    onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={e => setFocused(e.currentTarget.contains(e.relatedTarget))}
    onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dismiss() } }}>
    <span className="mt-0.5 inline-flex shrink-0">{type === 'loading' ? <Spinner />
      : <Icon icon={icons[type].icon} aria-hidden="true" className={'size-5 ' + icons[type].color} />}</span>
    <div className="min-w-0 flex-1 self-center text-sm wrap-anywhere">
      <p className="font-medium">{title}</p>
      {detail && <p className="mt-1 text-muted-foreground">{detail}</p>}
      {action && <Button variant="outline" size="sm" className="mt-2" data-testid={'feedback-action-activate-' + entry.id}
        onClick={() => { dismiss(); action.onClick() }}>{action.label}</Button>}
    </div>
    <Button variant="ghost" size="icon-xs" aria-label={label + ' · ' + title} data-testid={'feedback-item-dismiss-' + entry.id}
      onClick={dismiss}><Icon icon={close} aria-hidden="true" /></Button>
  </div>
}

// A native modal makes sibling DOM inert, including high-z-index feedback.
function useModalHost(active: boolean) {
  const [host, setHost] = useState<HTMLDialogElement | null>(null)
  useLayoutEffect(() => {
    if (!active) { setHost(null); return }
    function sync() {
      const focused = document.activeElement?.closest<HTMLDialogElement>('dialog:modal')
      setHost(focused ?? Array.from(document.querySelectorAll<HTMLDialogElement>('dialog:modal')).at(-1) ?? null)
    }
    sync()
    const observer = new MutationObserver(records => {
      if (records.some(record => record.target instanceof HTMLDialogElement || record.removedNodes.length)) sync()
    })
    observer.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true, childList: true })
    document.addEventListener('focusin', sync)
    return () => { observer.disconnect(); document.removeEventListener('focusin', sync) }
  }, [active])
  return host
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const nextId = useRef(0)
  const [entries, setEntries] = useState<VisibleEntry[]>([])
  const modalHost = useModalHost(entries.length > 0)
  const api = useMemo(() => createFeedbackApi(entry => {
    const id = ++nextId.current
    const origin = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setEntries(list => [{ ...entry, id, revision: 0, origin }, ...list])
    return id
  }, id => setEntries(list => list.filter(item => item.id !== id)),
  (id, entry) => setEntries(list => list.map(item => item.id === id ? { ...entry, id, revision: item.revision + 1, origin: item.origin } : item)),
  kind => setEntries(list => list.filter(item => item.kind !== kind))), [])

  const regions = (['notification', 'message'] as const).map(kind => <div key={kind} data-feedback-region={kind}
      aria-live="polite" aria-relevant="additions text"
      className={'pointer-events-none fixed z-50 grid max-h-[44dvh] gap-2 overflow-y-auto overscroll-contain p-1 ' + (kind === 'notification'
        ? 'inset-x-2 top-[max(.5rem,env(safe-area-inset-top))] sm:start-auto sm:w-88'
        : 'inset-x-2 bottom-[max(.5rem,env(safe-area-inset-bottom))] justify-items-center sm:mx-auto sm:max-w-lg')}>
      {entries.filter(item => item.kind === kind).map(entry => <FeedbackItem key={entry.id} entry={entry}
        remove={() => setEntries(list => list.filter(item => item.id !== entry.id))} />)}
    </div>)
  return <FeedbackContext.Provider value={api}>{children}{modalHost ? createPortal(regions, modalHost) : regions}</FeedbackContext.Provider>
}
