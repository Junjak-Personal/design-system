<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import { splitLocalDateTime, type DateTimeSheetLabels } from '../../../src/components/forms/date-time-model'
import AdaptiveDialog from './AdaptiveDialog.vue'

defineProps<DateTimeSheetLabels & {
  portalTo?: string | HTMLElement
  appearance?: 'system' | 'light' | 'dark'
}>()
const value = defineModel<string>({ required: true })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const open = defineModel<boolean>('open', { required: true })
const formId = useId()
const day = ref('')
const time = ref('')
watch(open, showing => {
  if (!showing) return
  const { day: date, time: clock } = splitLocalDateTime(value.value)
  day.value = date
  time.value = clock
}, { immediate: true })

function apply() {
  const next = day.value + 'T' + time.value
  if (next === value.value) emit('update:modelValue', next)
  else value.value = next
  open.value = false
}
</script>

<template>
  <AdaptiveDialog v-model:open="open" :title="title" :close-label="closeLabel" :portal-to="portalTo" :appearance="appearance">
    <template v-if="$slots.trigger" #trigger><slot name="trigger" /></template>
    <form :id="formId" class="jds-datetime" @submit.prevent="apply">
      <label>{{ dateLabel }}<input v-model="day" type="date" required data-testid="datetime-date-input" /></label>
      <label>{{ timeLabel }}<input v-model="time" type="time" required data-testid="datetime-time-input" /></label>
    </form>
    <template #footer>
      <button type="button" data-testid="datetime-sheet-cancel" @click="open = false">{{ cancelLabel }}</button>
      <button type="submit" :form="formId" class="jds-primary" :disabled="!day || !time" data-testid="datetime-sheet-apply">{{ applyLabel }}</button>
    </template>
  </AdaptiveDialog>
</template>
