<script setup lang="ts">
import { Icon } from '@iconify/vue'
import emptyIcon from '@iconify-icons/material-symbols/inbox-outline'
import errorIcon from '@iconify-icons/material-symbols/error-outline'
import Button from '../ui/Button.vue'
import Spinner from '../ui/Spinner.vue'
type FeedbackProps = { title: string; description?: string } & (
  | { kind: 'loading' }
  | { kind: 'empty'; action?: { label: string; onClick: () => void } }
  | { kind: 'error'; retryLabel: string }
)
defineProps<FeedbackProps>()
const emit = defineEmits<{ retry: [] }>()
</script>
<template><section class="grid justify-items-center gap-3 rounded-xl border border-border bg-card p-8 text-center text-card-foreground">
  <Spinner v-if="kind === 'loading'" class="size-6 text-accent-foreground" /><Icon v-else :icon="kind === 'empty' ? emptyIcon : errorIcon" aria-hidden="true" class="size-7 text-muted-foreground" />
  <div :role="kind === 'error' ? 'alert' : 'status'"><h2 class="font-semibold">{{ title }}</h2><p v-if="description" class="mt-1 text-sm text-muted-foreground">{{ description }}</p></div>
  <Button v-if="kind === 'error'" variant="outline" data-testid="feedback-error-retry" @click="emit('retry')">{{ retryLabel }}</Button><Button v-if="kind === 'empty' && action" variant="outline" data-testid="feedback-empty-recover" @click="action.onClick()">{{ action.label }}</Button>
</section></template>
