<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { Icon } from '@iconify/vue'
import list from '@iconify-icons/material-symbols/format-list-bulleted'
import chevron from '@iconify-icons/material-symbols/chevron-right'
import expanded from '@iconify-icons/material-symbols/expand-more'
import { copy } from '../../../../src/components/documents/document-outline-copy'
import styles from '../../../../src/components/documents/documents.module.css'
import type { OutlineEntry } from '../../../../src/components/documents/outline-entry'
import { useLocale } from '../ui/theme'
import Button from '../ui/Button.vue'
defineProps<{
  entries: readonly OutlineEntry[]
  activeId?: string
  collapsedIds: ReadonlySet<string>
  disabled?: boolean
}>()
const emit = defineEmits<{ toggle: [id: string]; expandAll: []; navigate: [id: string] }>()
const id = useId()
const panel = ref<HTMLDivElement | null>(null)
const locale = useLocale()
const text = computed(() => copy[locale.value])
function navigate(id: string) {
  panel.value?.hidePopover()
  emit('navigate', id)
}
</script>

<template>
  <Button
    variant="ghost"
    size="icon"
    :aria-label="text.title"
    :title="text.title"
    :popovertarget="id"
    :disabled="disabled || !entries.length"
    data-testid="document-outline-open"
    ><Icon :icon="list"
  /></Button>
  <div :id="id" ref="panel" popover="auto" :class="styles.outline" data-testid="document-outline-panel">
    <div class="flex items-center justify-between gap-2 border-b px-2 pb-2">
      <h2 class="text-sm font-semibold">{{ text.title }}</h2>
      <Button
        variant="outline"
        size="xs"
        :disabled="disabled || !collapsedIds.size"
        data-testid="document-outline-expand-all"
        @click="emit('expandAll')"
        >{{ text.all }}</Button
      >
    </div>
    <nav :aria-label="text.nav" class="max-h-[50dvh] overflow-y-auto py-1">
      <div
        v-for="(entry, i) in entries"
        :key="entry.id"
        class="flex items-center gap-1 py-0.5"
        :style="{ paddingInlineStart: (entry.level - 1) * 12 + 'px' }"
      >
        <Button
          variant="ghost"
          size="icon-sm"
          :disabled="disabled || entry.foldable === false"
          :aria-expanded="!collapsedIds.has(entry.id)"
          :aria-label="entry.title + ' · ' + (collapsedIds.has(entry.id) ? text.expand : text.fold)"
          :data-testid="'document-outline-fold-' + i"
          @click="emit('toggle', entry.id)"
          ><Icon :icon="collapsedIds.has(entry.id) ? chevron : expanded"
        /></Button>
        <Button
          :variant="activeId === entry.id ? 'secondary' : 'outline'"
          size="sm"
          :disabled="disabled"
          :aria-current="activeId === entry.id ? 'location' : undefined"
          class="min-w-0 flex-1 justify-start"
          :data-testid="'document-outline-jump-' + i"
          @click="navigate(entry.id)"
          ><span class="truncate">{{ entry.title }}</span></Button
        >
      </div>
    </nav>
  </div>
</template>
