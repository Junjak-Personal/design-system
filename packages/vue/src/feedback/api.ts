import { inject, type InjectionKey } from 'vue'

export type NoticeAction = { label: string; onClick: () => void }
export type MessageType = 'info' | 'success' | 'warning' | 'error' | 'loading'
export type MessageOptions = { type?: MessageType; durationMs?: number }
type NotificationContent = { title: string; content?: string } & ({ action: NoticeAction; durationMs?: never } | { action?: never; durationMs?: number })
export type NotificationOptions = NotificationContent & { type?: Exclude<MessageType, 'loading'> }
export type FeedbackEntry =
  | { kind: 'message'; content: string; options: MessageOptions }
  | { kind: 'notification'; options: NotificationOptions }
export type VisibleEntry = FeedbackEntry & { id: number; revision: number; origin: HTMLElement | null }

export function createFeedbackApi(add: (entry: FeedbackEntry) => number, remove: (id: number) => void,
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
    return { destroy: () => remove(id), update: (next: NotificationOptions) => replace(id, { kind: 'notification', options: next }) }
  }
  const typed = (type: MessageType) => (content: string, options?: Omit<MessageOptions, 'type'>) => message(content, { ...options, type })
  const card = (type: Exclude<MessageType, 'loading'>) => (options: NotificationContent) => notification({ ...options, type })
  return {
    message: { create: message, info: typed('info'), success: typed('success'), warning: typed('warning'),
      error: typed('error'), loading: typed('loading'), destroyAll: () => clear('message') },
    notification: { create: notification, info: card('info'), success: card('success'), warning: card('warning'),
      error: card('error'), destroyAll: () => clear('notification') },
  }
}
export const feedbackKey: InjectionKey<ReturnType<typeof createFeedbackApi>> = Symbol('J-DS feedback')
function useFeedback() {
  const api = inject(feedbackKey)
  if (!api) throw new Error('Wrap this component in <FeedbackProvider> to use feedback.')
  return api
}
export function useMessage() { return useFeedback().message }
export function useNotification() { return useFeedback().notification }
