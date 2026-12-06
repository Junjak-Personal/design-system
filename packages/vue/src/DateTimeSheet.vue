<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import AdaptiveDialog from './AdaptiveDialog.vue'

defineProps<{
  title: string; dateLabel: string; timeLabel: string; cancelLabel: string; applyLabel: string; closeLabel: string
  portalTo?: string | HTMLElement
  appearance?: 'system' | 'light' | 'dark'
}>()
const value = defineModel<string>({ required: true })
const open = defineModel<boolean>('open', { required: true })
const formId = useId()
const day = ref('')
const time = ref('')
watch(open, showing => {
  if (!showing) return
  const [date = '', clock = ''] = value.value.split('T')
  day.value = date
  time.value = clock
}, { immediate: true })

function apply() {
  value.value = day.value + 'T' + time.value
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
