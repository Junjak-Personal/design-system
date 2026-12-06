<script setup lang="ts">
import { computed, shallowRef, ref, nextTick } from 'vue'
import { parseDate, today, getLocalTimeZone, type DateValue } from '@internationalized/date'
import { CalendarRoot, CalendarGrid, CalendarGridHead, CalendarGridBody, CalendarGridRow, CalendarHeadCell, CalendarCell, CalendarCellTrigger, CalendarPrev, CalendarNext } from 'reka-ui'
import { useLocale } from '../ui/theme'
import type { DateRange } from './field'
const props = defineProps<{ name: string; label: string; value?: string; range?: DateRange; initial?: string; min?: string; max?: string; fixedWeeks?: boolean; autoFocus?: boolean }>()
const emit = defineEmits<{ select: [string]; preview: [string] }>()
const locale = useLocale()
const labels = { ko: ['이전 달', '다음 달', '연도', '월', '오늘'], en: ['Previous month', 'Next month', 'Year', 'Month', 'Today'], ja: ['前の月', '次の月', '年', '月', '今日'] }
function parse(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  try { return parseDate(value) } catch { return undefined }
}
const minimum = computed(() => parse(props.min))
const maximum = computed(() => parse(props.max))
const now = today(getLocalTimeZone())
const seed = parse(props.initial || props.value || props.range?.start) ?? now
const page = shallowRef<DateValue>(minimum.value && seed.compare(minimum.value) < 0 ? minimum.value : maximum.value && seed.compare(maximum.value) > 0 ? maximum.value : seed)
const months = computed(() => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(locale.value, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, i, 1)))))
type View = 'day' | 'month' | 'year'
const view = ref<View>('day')
const yearPage = ref(Math.floor(page.value.year / 12) * 12)
const group = ref<HTMLElement>()
const firstYear = computed(() => minimum.value?.year ?? 1)
const lastYear = computed(() => maximum.value?.year ?? 9999)
const periods = computed(() => Array.from({ length: 12 }, (_, index) => view.value === 'year' ? yearPage.value + index : index + 1))
const parts = computed(() => locale.value === 'en' ? ['month','year'] as const : ['year','month'] as const)
function changeView(next: View) {
  if (next === 'year') yearPage.value = Math.floor(page.value.year / 12) * 12
  view.value = next
  nextTick(() => group.value?.querySelector<HTMLElement>('[data-focus="current"]:not(:disabled)')?.focus())
}
function jump(part: 'month' | 'year', n: number) {
  let next = page.value.set({ [part]: n })
  if (minimum.value && next.compare(minimum.value) < 0) next = minimum.value
  if (maximum.value && next.compare(maximum.value) > 0) next = maximum.value
  page.value = next
}
function navigate(direction: number) {
  if (view.value === 'year') yearPage.value += direction * 12
  else jump('year', page.value.year + direction)
}
function periodValue(n: number) {
  return view.value === 'year' ? String(n).padStart(4, '0') : String(page.value.year).padStart(4, '0') + '-' + String(n).padStart(2, '0')
}
function allowed(n: number) {
  const period = periodValue(n)
  return (!props.min || period >= props.min.slice(0, period.length)) && (!props.max || period <= props.max.slice(0, period.length))
}
function selectPeriod(n: number) {
  const part = view.value === 'year' ? 'year' : 'month'
  jump(part, n)
  changeView(part === 'year' ? 'month' : 'day')
}
</script>
<template>
  <CalendarRoot v-slot="{ grid, weekDays }" v-model:placeholder="page" :model-value="parse(value)" :locale="locale" :calendar-label="label"
    :min-value="minimum" :max-value="maximum" :initial-focus="autoFocus !== false" :fixed-weeks="fixedWeeks" prevent-deselect
    :class="$style.calendar" @update:model-value="$event && emit('select', $event.toString())">
    <div ref="group" :data-view="view" @pointerleave="emit('preview', '')">
    <div :class="$style.header">
      <div>
        <button type="button" :class="$style.nav" :disabled="view === 'year' ? yearPage <= firstYear : page.year <= firstYear" :aria-label="labels[locale][0] + ' · ' + labels[locale][2]"
          :data-testid="'date-' + name + '-previous-' + (view === 'year' ? 'page' : 'year')" @click="navigate(-1)">«</button>
        <CalendarPrev v-if="view === 'day'" :class="$style.nav" :aria-label="labels[locale][0]" :data-testid="'date-' + name + '-previous'">‹</CalendarPrev>
      </div>
      <div>
        <strong v-if="view === 'year'" aria-live="polite">{{ Math.max(firstYear, yearPage) }} – {{ Math.min(lastYear, yearPage + 11) }}</strong>
        <template v-else v-for="part in parts" :key="part">
          <button v-if="view === 'day' || part === 'year'" type="button" :class="$style.heading" :aria-label="labels[locale][part === 'year' ? 2 : 3]"
            :data-focus="view === 'day' && part === 'month' ? 'current' : undefined" :data-testid="'date-' + name + '-choose-' + part" @click="changeView(part)">
            {{ part === 'year' ? page.year : months[page.month - 1] }}
          </button>
        </template>
      </div>
      <div>
        <CalendarNext v-if="view === 'day'" :class="$style.nav" :aria-label="labels[locale][1]" :data-testid="'date-' + name + '-next'">›</CalendarNext>
        <button type="button" :class="$style.nav" :disabled="view === 'year' ? yearPage + 12 > lastYear : page.year >= lastYear" :aria-label="labels[locale][1] + ' · ' + labels[locale][2]"
          :data-testid="'date-' + name + '-next-' + (view === 'year' ? 'page' : 'year')" @click="navigate(1)">»</button>
      </div>
    </div>
    <div v-if="view !== 'day'" :class="$style.periods" role="group" :aria-label="labels[locale][view === 'month' ? 3 : 2]">
      <template v-for="n in periods" :key="n">
        <button v-if="n > 0 && n < 10000" type="button" :class="$style.period" :aria-pressed="(value || range?.start || '').startsWith(periodValue(n))"
          :disabled="!allowed(n)" :data-focus="n === (view === 'year' ? page.year : page.month) ? 'current' : undefined"
          :data-testid="'date-' + name + '-' + view + '-' + n" @click="selectPeriod(n)">{{ view === 'year' ? n : months[n - 1] }}</button>
      </template>
    </div>
    <template v-else>
    <CalendarGrid v-for="month in grid" :key="month.value.toString()" :class="$style.grid">
      <CalendarGridHead><CalendarGridRow><CalendarHeadCell v-for="(day, i) in weekDays" :key="i">{{ day }}</CalendarHeadCell></CalendarGridRow></CalendarGridHead>
      <CalendarGridBody><CalendarGridRow v-for="(week, i) in month.rows" :key="i">
        <CalendarCell v-for="day in week" :key="day.toString()" :date="day" :data-range="range && day.toString() > range.start && day.toString() < range.end ? 'middle' : undefined">
          <CalendarCellTrigger :day="day" :month="month.value" :class="$style.day" :data-outside="day.month !== month.value.month" :data-today="day.toString() === now.toString()"
            :data-testid="'date-' + name + '-select-' + day.toString()" :data-range-endpoint="range && [range.start, range.end].includes(day.toString()) || undefined"
            @pointerenter="emit('preview', day.toString())" @focus="emit('preview', day.toString())" />
        </CalendarCell>
      </CalendarGridRow></CalendarGridBody>
    </CalendarGrid>
    <div :class="$style.footer"><button type="button" :class="$style.today" :disabled="(minimum && now.compare(minimum) < 0) || (maximum && now.compare(maximum) > 0)" :data-testid="'date-' + name + '-today'" @click="emit('select', now.toString())">{{ labels[locale][4] }}</button></div>
    </template>
    </div>
  </CalendarRoot>
</template>
<style module src="../../../../src/components/forms/picker-calendar.module.css"></style>
<style scoped>
[data-selected], [data-range-endpoint] { background-color: var(--primary); color: var(--primary-foreground); }
[data-disabled] { opacity: .4; }
</style>
