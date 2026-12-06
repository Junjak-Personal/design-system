<script setup lang="ts">
import { ref } from 'vue'
import { ChoiceGroup, FilterChip, DateTimeSheet } from '../dist/index.js'
import '../../styles/dist/tokens.css'
import '../../styles/choice.css'
import '../../styles/sheet.css'

const category = ref('food')
const options = [{ value: 'food', label: '식비' }, { value: 'transit', label: '교통' }]
const filtered = ref(false)
const open = ref(false)
const value = ref('2025-07-19T14:30')
</script>

<template>
  <main data-jds-theme="dark">
    <div id="portals" />
    <ChoiceGroup v-model="category" name="expense" label="카테고리" :options="options" />
    <FilterChip v-model="filtered" label="식비만" />
    <DateTimeSheet v-model="value" v-model:open="open" portal-to="#portals" title="소비 일시"
      date-label="날짜" time-label="시간" cancel-label="취소" apply-label="적용" close-label="닫기">
      <template #trigger><button type="button" data-testid="expense-datetime-open">일시 변경</button></template>
    </DateTimeSheet>
    <output id="committed">{{ value }}</output>
  </main>
</template>
