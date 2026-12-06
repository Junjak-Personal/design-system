<script setup lang="ts">
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, type PopoverAnchorProps } from 'reka-ui'
import { useThemeRoot } from '../ui/theme'

defineOptions({ inheritAttrs: false })
const { align = 'start', manageFocus = true } = defineProps<{
  label: string
  align?: 'start' | 'center' | 'end'
  reference?: PopoverAnchorProps['reference']
  manageFocus?: boolean
}>()
const open = defineModel<boolean>('open', { default: false })
const themeRoot = useThemeRoot()
function onAutoFocus(event: Event) {
  if (!manageFocus) event.preventDefault()
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverAnchor v-if="reference" :reference="reference" />
    <PopoverTrigger v-if="$slots.trigger" as-child data-testid="popover-panel-toggle">
      <slot name="trigger" />
    </PopoverTrigger>
    <PopoverPortal :to="themeRoot ?? undefined">
      <PopoverContent v-bind="$attrs" :aria-label="label" :align="align" :side-offset="4" :collision-padding="8"
        class="z-50 w-max max-w-[calc(100vw-1rem)] max-h-(--reka-popover-content-available-height) overflow-auto overscroll-contain rounded-lg border border-border bg-card p-2 text-card-foreground shadow-md"
        @open-auto-focus="onAutoFocus" @close-auto-focus="onAutoFocus">
        <slot :close="() => open = false" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
