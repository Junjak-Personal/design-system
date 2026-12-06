<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import saved from '@iconify-icons/material-symbols/cloud-done-outline'
import dirty from '@iconify-icons/material-symbols/edit-outline'
import saving from '@iconify-icons/material-symbols/progress-activity'
import offline from '@iconify-icons/material-symbols/cloud-off-outline'
import warning from '@iconify-icons/material-symbols/warning-outline'
import { copy } from '../../../../src/components/documents/save-status-copy'
import Button from '../ui/Button.vue'
import { useLocale } from '../ui/theme'
import type { SaveStatusProps } from './types'
const props = defineProps<SaveStatusProps>()
defineEmits<{ retry: [] }>()
const locale = useLocale()
const text = computed(() => copy[locale.value])
const label = computed(() =>
  props.status === 'offline'
    ? props.draftStored
      ? text.value.stored
      : text.value.lost
    : text.value[props.status],
)
const hint = computed(() =>
  props.status === 'offline'
    ? props.draftStored
      ? text.value.storedHint
      : text.value.lostHint
    : label.value,
)
const icons = { saved, dirty, saving, error: offline, offline, conflict: warning, format: warning }
const sizing =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-md text-xs sm:h-8 sm:w-28'
</script>

<template>
  <div role="status" aria-atomic="true" data-testid="document-save-status" :data-state="props.status">
    <Button
      v-if="props.status === 'error'"
      variant="outline"
      :class="[sizing, 'border-destructive px-1 text-destructive']"
      :aria-label="label + '. ' + props.message + ' · ' + text.retry"
      :title="props.message + ' · ' + text.retry"
      data-testid="document-save-retry"
      @click="$emit('retry')"
    >
      <Icon :icon="icons.error" aria-hidden="true" /><span class="hidden sm:inline">{{ label }}</span>
    </Button>
    <span
      v-else
      :class="[
        sizing,
        props.status === 'offline' && !props.draftStored ? 'text-destructive' : 'text-muted-foreground',
      ]"
      :title="hint"
    >
      <Icon
        :icon="icons[props.status]"
        aria-hidden="true"
        class="size-4 shrink-0"
        :class="{ 'motion-safe:animate-spin': props.status === 'saving' }"
      />
      <span class="sr-only sm:not-sr-only">{{ label }}</span
      ><span v-if="props.status === 'offline'" class="sr-only">{{ hint }}</span>
    </span>
  </div>
</template>
