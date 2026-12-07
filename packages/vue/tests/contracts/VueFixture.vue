<script setup lang="ts">
import { ref } from 'vue'
import { Button, ChoiceGroup, DatePicker, DateTimeSheet, instantToLocalDateTime } from '../../dist/index.js'

function unexpectedSubmit() { throw new Error('Sheet submitted its parent form') }
const category = ref<string | null>('food')
const choices = ref(0)
const commits = ref(0)
const closes = ref(0)
const open = ref(false)
const date = ref('2025-07-19')
const value = ref(instantToLocalDateTime(new Date('2025-07-18T15:05:00Z'), 'Asia/Seoul'))
</script>

<template>
  <form @submit.prevent="unexpectedSubmit">
    <ChoiceGroup v-model="category" name="expense" label="Category"
      :options="[{ value: 'food', label: 'Food' }, { value: 'transit', label: 'Transit' }]" @update:model-value="choices++">
      <template #icon>★</template>
    </ChoiceGroup>
    <Button @click="category = null">Reset</Button>
    <output id="choices">{{ choices }}</output>
    <DatePicker v-model="date" name="day" label="Day" />
    <DateTimeSheet v-model="value" v-model:open="open" title="Date and time" date-label="Date" time-label="Time"
      cancel-label="Cancel" close-label="Close" apply-label="Apply" @update:model-value="commits++" @update:open="next => { if (!next) closes++ }">
      <template #trigger><Button>Edit</Button></template>
    </DateTimeSheet>
    <Button @click="value = '2026-01-01T08:30'">Load record</Button>
    <output id="committed">{{ value }}</output><output id="commits">{{ commits }}</output><output id="closes">{{ closes }}</output>
  </form>
</template>
