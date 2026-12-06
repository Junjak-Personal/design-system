<script setup lang="ts">
import { computed } from 'vue'
import FeedbackState from '../layout/FeedbackState.vue'
import Button from '../ui/Button.vue'
import { useLocale } from '../ui/theme'
import type { InboxNotification } from './notification'
const props = defineProps<{ state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; items: readonly InboxNotification[] }>()
const emit = defineEmits<{ retry: []; readChange: [id: string, read: boolean]; markAllRead: [] }>()
const locale = useLocale()
const text = computed(() => copy[locale.value])
const unread = computed(() => props.state === 'ready' ? props.items.filter(item => !item.read).length : 0)
const copy = {
  ko: { inbox: '알림함', loading: '알림을 불러오는 중', error: '알림을 불러오지 못했어요', retry: '다시 시도', empty: '아직 받은 알림이 없어요', count: (n: number) => '안 읽은 알림 ' + n + '개', all: '모두 읽음으로 표시', read: '읽음으로 표시', unread: '안 읽음으로 표시' },
  en: { inbox: 'Notifications', loading: 'Loading notifications', error: 'Could not load notifications', retry: 'Try again', empty: 'No notifications yet', count: (n: number) => n + (n === 1 ? ' unread notification' : ' unread notifications'), all: 'Mark all as read', read: 'Mark as read', unread: 'Mark as unread' },
  ja: { inbox: '通知一覧', loading: '通知を読み込み中', error: '通知を読み込めませんでした', retry: '再試行', empty: '通知はまだありません', count: (n: number) => '未読の通知 ' + n + ' 件', all: 'すべて既読にする', read: '既読にする', unread: '未読にする' },
}
</script>
<template>
  <FeedbackState v-if="state === 'loading'" kind="loading" :title="text.loading" />
  <FeedbackState v-else-if="state === 'error'" kind="error" :title="text.error" :description="message" :retry-label="text.retry" @retry="emit('retry')" />
  <FeedbackState v-else-if="!items.length" kind="empty" :title="text.empty" />
  <section v-else :aria-label="text.inbox" class="min-w-0 text-card-foreground"><header class="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
    <span role="status" aria-atomic="true" class="text-sm font-medium tabular-nums">{{ text.count(unread) }}</span>
    <Button size="sm" variant="outline" :aria-disabled="!unread" data-testid="inbox-notifications-read-all" @click="unread && emit('markAllRead')">{{ text.all }}</Button>
  </header>
  <ul class="divide-y"><li v-for="(item, i) in items" :key="item.id" class="grid min-w-0 grid-cols-[.5rem_1fr] gap-x-3 py-4">
    <span aria-hidden="true" :class="item.read ? 'border border-input' : 'bg-info'" class="mt-2 size-2 rounded-full" />
    <div class="grid min-w-0 gap-1"><h3 :class="item.read ? 'font-medium' : 'font-semibold'">{{ item.title }}</h3><p v-if="item.description" class="text-sm text-muted-foreground">{{ item.description }}</p>
      <div class="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><time v-if="item.timestamp" :datetime="item.timestamp.dateTime" class="text-xs text-muted-foreground">{{ item.timestamp.label }}</time>
        <Button size="xs" variant="outline" class="ms-auto" :aria-label="(item.read ? text.unread : text.read) + ' · ' + item.title" :data-testid="'inbox-read-toggle-' + i" @click="emit('readChange', item.id, !item.read)">{{ item.read ? text.unread : text.read }}</Button>
      </div>
    </div>
  </li></ul></section>
</template>
