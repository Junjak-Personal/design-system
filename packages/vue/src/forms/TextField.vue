<script setup lang="ts">
import FieldFrame from './FieldFrame.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const { leadingText, trailingText, ...field } = defineProps<FieldLabels & { leadingText?: string; trailingText?: string }>()
const model = defineModel<string>({ default: '' })
</script>

<template>
  <FieldFrame v-bind="field" v-slot="{ control }">
    <div class="flex min-w-0 items-center" :class="{ 'rounded-md border bg-card': leadingText || trailingText }">
      <span v-if="leadingText" class="ps-3 text-sm text-muted-foreground" aria-hidden="true">{{ leadingText }}</span>
      <input v-model="model" class="ds-control min-h-11 w-full min-w-0" :data-testid="'form-' + (field.name || 'text') + '-input'" v-bind="{ ...$attrs, ...control }">
      <span v-if="trailingText" class="pe-3 text-sm text-muted-foreground" aria-hidden="true">{{ trailingText }}</span>
    </div>
  </FieldFrame>
</template>
