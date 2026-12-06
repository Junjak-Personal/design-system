<script setup lang="ts">
import { computed, ref, useId, watchPostEffect } from 'vue'
import { useLocale } from '../ui/theme'
const props = withDefaults(defineProps<{ name: string; label: string; swatches?: readonly string[]; disabled?: boolean; testPrefix?: string }>(), { testPrefix: 'form' })
const model = defineModel<string>({ required: true })
const locale = useLocale()
const labels = { ko: ['6자리 HEX 색상을 입력하세요.', '추천 색상'], en: ['Enter a six-digit HEX color.', 'Suggested colors'], ja: ['6桁の HEX カラーを入力してください。', 'おすすめの色'] }
const id = useId()
const input = ref<HTMLInputElement>()
const draft = ref<{ text: string; base: string } | null>(null)
const text = computed(() => draft.value?.base === model.value ? draft.value.text : model.value)
function normalize(value: string) {
  const hex = value.trim().replace(/^#/, '')
  return /^[a-f\d]{6}$/i.test(hex) ? '#' + hex.toLowerCase() : null
}
const colors = computed(() => [...new Set(props.swatches?.map(normalize).filter(color => color !== null))])
function choose(color: string) {
  model.value = color
  draft.value = null
}
function edit(event: Event) {
  const text = (event.currentTarget as HTMLInputElement).value
  const hex = normalize(text)
  draft.value = { text, base: hex ?? model.value }
  if (hex) model.value = hex
}
watchPostEffect(cleanup => {
  const form = input.value?.form
  const reset = (event: Event) => queueMicrotask(() => { if (!event.defaultPrevented) draft.value = null })
  form?.addEventListener('reset', reset)
  cleanup(() => form?.removeEventListener('reset', reset))
})
</script>
<template>
  <div class="grid min-w-0 gap-2">
    <label :for="id" class="text-sm font-medium">{{ label }}</label>
    <div class="flex items-center gap-2">
      <input type="color" class="ds-control" :name="name" :value="model" :disabled="disabled" :aria-label="label" :data-testid="testPrefix + '-' + name + '-pick'" @input="choose(($event.currentTarget as HTMLInputElement).value)">
      <input :id="id" ref="input" class="ds-control font-mono" :value="text" required pattern="\s*#?[a-fA-F0-9]{6}\s*" autocomplete="off" spellcheck="false" :disabled="disabled"
        :aria-invalid="!normalize(text) || undefined" :aria-describedby="!normalize(text) ? id + '-error' : undefined" :data-testid="testPrefix + '-' + name + '-input'" @input="edit" @blur="normalize(text) && (draft = null)">
    </div>
    <p v-if="!normalize(text)" :id="id + '-error'" class="text-sm text-destructive">{{ labels[locale][0] }}</p>
    <div v-if="colors.length" role="group" :aria-label="labels[locale][1]" class="flex flex-wrap gap-1">
      <button v-for="(color, i) in colors" :key="color" type="button" class="grid size-9 place-items-center rounded-md border bg-card" :disabled="disabled" :aria-label="color"
        :aria-pressed="color === model.toLowerCase()" :data-testid="testPrefix + '-' + name + '-swatch-' + i" @click="choose(color)">
        <span aria-hidden="true" class="size-5 rounded-full border" :style="{ backgroundColor: color }" />
      </button>
    </div>
  </div>
</template>
