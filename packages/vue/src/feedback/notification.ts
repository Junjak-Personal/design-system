export interface InboxNotification {
  id: string
  title: string
  description?: string
  timestamp?: { dateTime: string; label: string }
  read: boolean
}
