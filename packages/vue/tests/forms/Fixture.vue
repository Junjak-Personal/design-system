<script setup lang="ts">
import { ref } from 'vue'
import '../../src/styles.css'
import { MatrixPicker, type MatrixPoint, CheckboxList, ColorField, Combobox, DatePicker, DateRangePicker, InputOTP, NumberInput, PasswordField, PeriodField, SearchField, SegmentedControl, TimeField, type DateRange } from '../../src/forms'
import { TagInput } from '../../src/tags'
const tags = ref<string[]>([])
const query = ref('initial')
const draft = ref('initial')
const taste = ref<MatrixPoint | null>({ x: 2, y: 4 })
const segment = ref('a')
const segmentChanges = ref(0)
const choice = ref<string | null>(null)
const checked = ref(['locked'])
const date = ref('2026-05-12')
const range = ref<DateRange>({ start:'2026-05-12', end:'2026-05-14' })
const time = ref('09:00')
const week = ref('2026-W20')
const color = ref('#112233')
const number = ref('0.5')
const password = ref('word')
const otp = ref('')
const options = [{ value:'a', label:'A' },{ value:'locked', label:'Locked', disabled:true },{ value:'b', label:'B' }]
</script>
<template>
  <main>
    <h1>Form fixture</h1>
    <SearchField v-model:search-input="draft" v-model:applied-query="query" label="Search" clear-label="Clear" submit-label="Find" />
    <output id="applied">{{ query }}</output>
    <form id="choices">
      <SegmentedControl v-model="segment" name="section" label="Section" :options="options" required @update:model-value="segmentChanges++">
        <template #icon="{ option }"><span>{{ option.value.substring(0, 1) }}</span></template>
      </SegmentedControl>
      <output data-testid="fixture-section-changes">{{ segmentChanges }}</output>
      <button type="button" data-testid="fixture-section-reset" @click="segment = 'a'">Reset section</button>
      <button type="button" data-testid="fixture-choice-reset" @click="choice = null">Reset</button>
      <Combobox v-model="choice" name="book" label="Book" placeholder="Pick" :options="options" />
      <CheckboxList v-model="checked" name="flags" label="Flags" select-all-label="Select all" empty-label="Empty" :options="options" />
      <DatePicker v-model="date" name="date" label="Date" />
      <DateRangePicker v-model="range" name="trip" label="Trip" layout="range" start-label="Start" end-label="End" />
      <TimeField v-model="time" name="time" label="Time" min="08:00" max="18:00" :step="900" />
      <PeriodField v-model="week" type="week" name="week" label="Week" />
      <TagInput v-model="tags" label="Tags" name="tags" />
      <NumberInput v-model="number" name="step" label="Number" :step="0.25" />
      <PasswordField v-model="password" name="secret" label="Password" toggle-label="Reveal password" />
      <InputOTP v-model="otp" label="PIN" name="pin" :length="4" />
      <ColorField v-model="color" name="color" label="Color" :swatches="['#aabbcc']" />
      <MatrixPicker v-model="taste" name="taste" label="Taste" :x-axis="{label:'Body', low:'Light', high:'Full'}" :y-axis="{label:'Aroma', low:'Low', high:'High'}" />
    </form>
  </main>
</template>
