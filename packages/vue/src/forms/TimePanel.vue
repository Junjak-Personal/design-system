<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLocale } from '../ui/theme'
const props = defineProps<{ name: string; initial: string; min?: string; max?: string; step?: number | 'any' }>()
const emit = defineEmits<{ apply: [value: string]; cancel: [] }>()
const locale = useLocale()
const labels = { ko: ['시','분','초','밀리초','취소','적용','허용된 범위와 간격에 맞는 시간을 선택하세요.'], en: ['Hour','Minute','Second','Milliseconds','Cancel','Apply','Choose a time within the allowed range and step.'], ja: ['時','分','秒','ミリ秒','キャンセル','適用','指定された範囲と間隔に合う時刻を選んでください。'] }
const seed = props.initial || props.min || '00:00'
const hour = ref(seed.slice(0, 2))
const minute = ref(seed.slice(3, 5) || '00')
const second = ref(seed.slice(6, 8) || '00')
const fraction = ref((seed.split('.')[1] ?? '').padEnd(3, '0'))
const stepSeconds = computed(() => props.step === 'any' ? .001 : Number(props.step) || 60)
const fine = computed(() => stepSeconds.value % 60 !== 0 || [seed, props.min, props.max].some(time => time && time.length > 5))
const precise = computed(() => !Number.isInteger(stepSeconds.value) || [seed, props.min, props.max].some(time => time?.includes('.')))
const candidate = computed(() => hour.value + ':' + minute.value + (fine.value ? ':' + second.value : '') + (precise.value ? '.' + fraction.value.padStart(3,'0') : ''))
const valid = computed(() => {
  if (typeof document === 'undefined') return true
  const input = document.createElement('input')
  input.type = 'time'
  input.min = props.min ?? ''
  input.max = props.max ?? ''
  input.step = String(props.step ?? 60)
  input.defaultValue = props.initial
  input.value = candidate.value
  return !!input.value && input.validity.valid
})
const pad = (n: number) => String(n).padStart(2, '0')
</script>
<template>
  <div class="grid w-72 max-w-full gap-4 p-4">
    <div class="grid grid-cols-2 gap-2">
      <label class="grid gap-2 text-sm">{{ labels[locale][0] }}<select v-model="hour" class="ds-control" :data-testid="'time-' + name + '-hour'"><option v-for="n in 24" :key="n">{{ pad(n-1) }}</option></select></label>
      <label class="grid gap-2 text-sm">{{ labels[locale][1] }}<select v-model="minute" class="ds-control" :data-testid="'time-' + name + '-minute'"><option v-for="n in 60" :key="n">{{ pad(n-1) }}</option></select></label>
      <label v-if="fine" class="grid gap-2 text-sm">{{ labels[locale][2] }}<select v-model="second" class="ds-control" :data-testid="'time-' + name + '-second'"><option v-for="n in 60" :key="n">{{ pad(n-1) }}</option></select></label>
      <label v-if="precise" class="grid gap-2 text-sm">{{ labels[locale][3] }}<input :value="fraction" class="ds-control" inputmode="numeric" maxlength="3" :data-testid="'time-' + name + '-fraction'" @input="fraction = ($event.currentTarget as HTMLInputElement).value.replace(/\D/g, '')"></label>
    </div>
    <p v-if="!valid" role="status" class="text-sm text-destructive">{{ labels[locale][6] }}</p>
    <div class="flex justify-end gap-2">
      <button type="button" class="rounded-md border bg-card px-3 py-2" :data-testid="'time-' + name + '-cancel'" @click="emit('cancel')">{{ labels[locale][4] }}</button>
      <button type="button" class="rounded-md border bg-primary px-3 py-2 text-primary-foreground" :disabled="!valid" :data-testid="'time-' + name + '-apply'" @click="emit('apply', candidate)">{{ labels[locale][5] }}</button>
    </div>
  </div>
</template>
