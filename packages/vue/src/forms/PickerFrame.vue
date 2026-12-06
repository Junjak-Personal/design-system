<script setup lang="ts">
import { PopoverRoot, PopoverTrigger, PopoverContent } from 'reka-ui'
import { Icon } from '@iconify/vue'
import calendar from '@iconify-icons/material-symbols/calendar-month-outline'
import clock from '@iconify-icons/material-symbols/schedule'
import closeIcon from '@iconify-icons/material-symbols/close'
import { useLocale } from '../ui/theme'
import FieldFrame from './FieldFrame.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const { display, placeholder, clearable, readonly, kind = 'date', ...field } = defineProps<FieldLabels & { display: string; placeholder: string; kind?: 'date' | 'time'; clearable?: boolean; readonly?: boolean }>()
const open = defineModel<boolean>('open', { default: false })
defineEmits<{ clear: [] }>()
const locale = useLocale()
const clearText = { ko: '선택 지우기', en: 'Clear selection', ja: '選択を消去' }
</script>
<template>
  <FieldFrame v-bind="field" v-slot="{ control }">
    <PopoverRoot v-model:open="open">
      <div class="relative">
        <PopoverTrigger type="button" :id="control.id" :disabled="field.disabled || readonly" :aria-describedby="control['aria-describedby']" :aria-invalid="control['aria-invalid']"
          class="flex min-h-11 w-full items-center gap-2 rounded-md border bg-card px-3 text-start" :class="{ 'pe-11': clearable && display }" :data-testid="kind + '-' + field.name + '-open'">
          <Icon :icon="kind === 'time' ? clock : calendar" aria-hidden="true" class="size-4 shrink-0" /><span>{{ display || placeholder }}</span>
        </PopoverTrigger>
        <button v-if="clearable && display && !readonly" type="button" :disabled="field.disabled" :aria-label="clearText[locale]" class="absolute end-2 top-1/2 -translate-y-1/2 rounded-md border bg-secondary px-2" :data-testid="kind + '-' + field.name + '-clear'" @click="$emit('clear')"><Icon :icon="closeIcon" aria-hidden="true" /></button>
        <slot name="native" :control="control" />
      </div>
      <PopoverContent :side-offset="4" align="start" :aria-label="field.label" class="panel" :data-testid="kind + '-' + field.name + '-panel'">
        <slot />
      </PopoverContent>
    </PopoverRoot>
  </FieldFrame>
</template>
<style scoped>
.panel { z-index: 50; max-inline-size: calc(100vw - 1rem); max-block-size: min(85dvh,var(--reka-popover-content-available-height)); overflow: auto; overscroll-behavior: contain; background: var(--card); color: var(--foreground); border: 1px solid var(--ds-field-border); border-radius: var(--ds-radius-card); box-shadow: 0 6px 22px #0002; }
</style>
