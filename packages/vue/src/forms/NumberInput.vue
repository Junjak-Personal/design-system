<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import plus from '@iconify-icons/material-symbols/add'
import minus from '@iconify-icons/material-symbols/remove'
import Button from '../ui/Button.vue'
import { useLocale } from '../ui/theme'
import FieldFrame from './FieldFrame.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const { min, max, step = 1, readonly, ...field } = defineProps<FieldLabels & { name: string; min?: number; max?: number; step?: number; readonly?: boolean }>()
const model = defineModel<string>({ default: '' })
const input = ref<HTMLInputElement>()
const locale = useLocale()
const labels = { ko: ['감소', '증가'], en: ['Decrease', 'Increase'], ja: ['減らす', '増やす'] }
function adjust(direction: number) {
  if (!input.value) return
  if (direction > 0) input.value.stepUp()
  else input.value.stepDown()
  model.value = input.value.value
}
</script>
<template>
  <FieldFrame v-bind="field" v-slot="{ control }">
    <div class="flex min-w-0 gap-2">
      <input ref="input" :value="model" type="number" :min="min" :max="max" :step="step" :readonly="readonly" class="ds-control w-full"
        :data-testid="'form-' + field.name + '-input'" v-bind="{ ...$attrs, ...control }" @input="model = ($event.currentTarget as HTMLInputElement).value">
      <Button type="button" variant="outline" size="icon" class="size-11" :disabled="field.disabled || readonly || (model !== '' && min != null && +model <= min)"
        :aria-label="labels[locale][0] + ' · ' + field.label" :data-testid="'number-' + field.name + '-decrease'" @click="adjust(-1)"><Icon :icon="minus" aria-hidden="true" /></Button>
      <Button type="button" variant="outline" size="icon" class="size-11" :disabled="field.disabled || readonly || (model !== '' && max != null && +model >= max)"
        :aria-label="labels[locale][1] + ' · ' + field.label" :data-testid="'number-' + field.name + '-increase'" @click="adjust(1)"><Icon :icon="plus" aria-hidden="true" /></Button>
    </div>
  </FieldFrame>
</template>
