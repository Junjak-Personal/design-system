<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useLocale } from '../ui/theme'
import DatePicker from './DatePicker.vue'
import CalendarPanel from './CalendarPanel.vue'
import PickerFrame from './PickerFrame.vue'
import type { DateRange } from './field'
const props = withDefaults(defineProps<{ name: string; label: string; startLabel: string; endLabel: string; layout?: 'fields' | 'range' | 'split'; min?: string; max?: string; required?: boolean; disabled?: boolean; clearable?: boolean }>(), { layout: 'fields', clearable: true })
const model = defineModel<DateRange>({ required: true })
const locale = useLocale()
const labels = { ko: '시작일과 종료일을 모두 선택하세요.', en: 'Choose both a start and an end date.', ja: '開始日と終了日を選択してください。' }
const open = ref(false)
const attempted = ref(false)
const draft = ref<DateRange>({ ...model.value })
const hover = ref('')
const startMax = computed(() => model.value.end && (!props.max || model.value.end < props.max) ? model.value.end : props.max)
const endMin = computed(() => model.value.start && (!props.min || model.value.start > props.min) ? model.value.start : props.min)
const requireBoth = computed(() => props.required || !!model.value.start || !!model.value.end)
const missing = computed(() => requireBoth.value && (!model.value.start || !model.value.end))
const preview = computed(() => !draft.value.end && draft.value.start && hover.value ? ordered(draft.value.start, hover.value) : draft.value)
watch(open, next => { if (next) { draft.value = { ...model.value }; hover.value = '' } })
function ordered(first: string, second: string) {
  return first <= second ? { start: first, end: second } : { start: second, end: first }
}
function pick(day: string) {
  if (draft.value.start && !draft.value.end) {
    model.value = ordered(draft.value.start, day)
    open.value = false
  } else {
    draft.value = { start: day, end: '' }
    hover.value = ''
  }
}
function split(side: keyof DateRange, day: string) {
  draft.value = { ...draft.value, [side]: day }
  if (side === 'start' && day > draft.value.end) draft.value.end = ''
  if (draft.value.start && draft.value.end) {
    model.value = { ...draft.value }
    if (side === 'end') open.value = false
  }
}
function clear() {
  model.value = { start: '', end: '' }
  open.value = false
}
</script>
<template>
  <fieldset v-if="layout === 'fields'" :disabled="disabled" class="grid min-w-0 gap-3">
    <legend class="mb-2 font-semibold">{{ label }}</legend>
    <div class="grid gap-3 lg:grid-cols-2">
      <DatePicker :name="name + '-start'" :label="startLabel" :model-value="model.start" :min="min" :max="startMax" :required="required" :disabled="disabled" :clearable="clearable" @update:model-value="model = { ...model, start: $event }" />
      <DatePicker :name="name + '-end'" :label="endLabel" :model-value="model.end" :min="endMin" :max="max" :required="required" :disabled="disabled" :clearable="clearable" @update:model-value="model = { ...model, end: $event }" />
    </div>
  </fieldset>
  <PickerFrame v-else v-model:open="open" :name="name" :label="label" :display="[model.start, model.end].filter(Boolean).join(' ~ ')" placeholder="YYYY-MM-DD ~ YYYY-MM-DD"
    :clearable="clearable" :required="required" :disabled="disabled" :error="missing && attempted ? labels[locale] : undefined" @clear="clear">
    <template #native="{ control }">
      <input v-for="side in (['start','end'] as const)" :key="side" type="date" tabindex="-1" class="sr-only" :name="name + '-' + side" :value="model[side]" :disabled="disabled"
        :min="side === 'start' ? min : endMin" :max="side === 'start' ? startMax : max" :required="requireBoth" :aria-label="side === 'start' ? startLabel : endLabel"
        :data-testid="'form-' + name + '-' + side + '-input'" @invalid="attempted = true; ($event.currentTarget as HTMLInputElement).ownerDocument.getElementById(control.id)?.focus()">
    </template>
    <CalendarPanel v-if="layout === 'range'" :name="name" :label="label" :range="preview" :initial="model.start || model.end" :min="min" :max="max" @select="pick" @preview="hover = $event" />
    <div v-else class="flex flex-col sm:flex-row" :data-testid="'date-' + name + '-split'">
      <section v-for="side in (['start','end'] as const)" :key="side" :aria-label="side === 'start' ? startLabel : endLabel">
        <h3 class="px-3 pt-3 text-xs">{{ side === 'start' ? startLabel : endLabel }}</h3>
        <CalendarPanel :name="name + '-' + side" :label="side === 'start' ? startLabel : endLabel" :value="draft[side]" :initial="draft[side] || draft.start"
          :min="side === 'start' || !draft.start || (min && min > draft.start) ? min : draft.start" :max="max" fixed-weeks :auto-focus="side === 'start'" @select="split(side, $event)" />
      </section>
    </div>
  </PickerFrame>
</template>
