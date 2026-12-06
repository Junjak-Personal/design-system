<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getLocalTimeZone, parseDate, startOfWeek, today } from '@internationalized/date'
import type { FieldLabels } from './field'
import { useLocale } from '../ui/theme'
import CalendarPanel from './CalendarPanel.vue'
import TimePanel from './TimePanel.vue'
import PickerFrame from './PickerFrame.vue'
const { type, min, max, readonly, ...field } = defineProps<FieldLabels & { name: string; type: 'month' | 'week' | 'datetime-local'; min?: string; max?: string; readonly?: boolean }>()
const model = defineModel<string>({ default: '' })
const locale = useLocale()
const labels = { ko: ['이전 해', '다음 해'], en: ['Previous year','Next year'], ja: ['前年','翌年'] }
const open = ref(false)
const year = ref(2000)
const day = ref('')
const placeholders = { month: 'YYYY-MM', week: 'YYYY-Www', 'datetime-local': 'YYYY-MM-DD HH:mm' }
const monthNames = computed(() => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, i, 1)))))
watch(open, active => {
  if (!active) return
  const now = today(getLocalTimeZone()).toString()
  const seed = model.value || min || (max && max < now ? max : now)
  year.value = Number(seed.slice(0, 4))
  day.value = seed.slice(0, 10)
})
function monthValue(index: number) { return String(year.value).padStart(4, '0') + '-' + String(index + 1).padStart(2,'0') }
function allowed(value: string) { return (!min || min <= value) && (!max || max >= value) }
function weekStart(value?: string) {
  if (!value || !/^\d{4}-W\d{2}$/.test(value)) return undefined
  return startOfWeek(parseDate(value.slice(0, 4) + '-01-04'), 'en-GB', 'mon').add({ weeks: Number(value.slice(6)) - 1 })
}
function isoWeek(day: string) {
  const monday = startOfWeek(parseDate(day), 'en-GB', 'mon')
  const year = monday.add({ days: 3 }).year
  const first = weekStart(String(year).padStart(4, '0') + '-W01')!
  const index = 1 + (monday.toDate('UTC').getTime() - first.toDate('UTC').getTime()) / 604800000
  return String(year).padStart(4, '0') + '-W' + String(index).padStart(2, '0')
}
function choose(value: string) { model.value = value; open.value = false }
</script>
<template>
  <PickerFrame v-bind="field" v-model:open="open" :display="model.replace('T',' ')" :placeholder="placeholders[type]" :readonly="readonly" clearable @clear="choose('')">
    <template #native>
      <input v-model="model" :type="type" :name="field.name" :min="min" :max="max" :required="field.required" :readonly="readonly" :disabled="field.disabled"
        :aria-label="field.label" class="sr-only" tabindex="-1" :data-testid="'form-' + field.name + '-input'">
    </template>
    <div v-if="type === 'month'" class="grid w-72 max-w-full gap-3 p-3">
      <div class="flex items-center justify-between gap-2">
        <button type="button" class="rounded-md border bg-card px-3 py-2" :disabled="year <= Number(min?.slice(0,4) || 1)" :data-testid="'period-' + field.name + '-previous'" @click="year--">{{ labels[locale][0] }}</button>
        <strong aria-live="polite">{{ year }}</strong>
        <button type="button" class="rounded-md border bg-card px-3 py-2" :disabled="year >= Number(max?.slice(0,4) || 9999)" :data-testid="'period-' + field.name + '-next'" @click="year++">{{ labels[locale][1] }}</button>
      </div>
      <div class="grid grid-cols-3 gap-1">
        <button v-for="(month, i) in monthNames" :key="month" type="button" class="rounded-md border bg-card px-3 py-2" :disabled="!allowed(monthValue(i))" :aria-pressed="model === monthValue(i)"
          :data-testid="'period-' + field.name + '-select-' + monthValue(i)" @click="choose(monthValue(i))">{{ month }}</button>
      </div>
    </div>
    <CalendarPanel v-else-if="type === 'week'" :name="field.name" :label="field.label" :initial="weekStart(model)?.toString()" :min="weekStart(min)?.toString()" :max="weekStart(max)?.add({ days: 6 }).toString()"
      :range="{ start: weekStart(model)?.toString() || '', end: weekStart(model)?.add({ days: 6 }).toString() || '' }" @select="choose(isoWeek($event))" />
    <div v-else class="grid justify-items-center">
      <CalendarPanel :name="field.name" :label="field.label" :value="day" :min="min?.slice(0,10)" :max="max?.slice(0,10)" @select="day = $event" />
      <TimePanel :name="field.name" :initial="model.split('T')[1] || min?.split('T')[1] || '00:00'" :min="day === min?.slice(0,10) ? min?.split('T')[1] : undefined"
        :max="day === max?.slice(0,10) ? max?.split('T')[1] : undefined" @apply="choose(day + 'T' + $event)" @cancel="open = false" />
    </div>
  </PickerFrame>
</template>
