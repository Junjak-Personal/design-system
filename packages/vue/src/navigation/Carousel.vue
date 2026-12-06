<script setup lang="ts">
import { computed, ref } from 'vue'
import { Icon } from '@iconify/vue'
import left from '@iconify-icons/material-symbols/chevron-left'
import right from '@iconify-icons/material-symbols/chevron-right'
import Button from '../ui/Button.vue'
import { useLocale } from '../ui/theme'
const props = defineProps<{ label: string; slides: readonly { id: string; content?: string }[] }>()
const locale = useLocale()
const copy = { ko: { previous: '이전 카드', next: '다음 카드', slide: '카드' }, en: { previous: 'Previous card', next: 'Next card', slide: 'Card' }, ja: { previous: '前のカード', next: '次のカード', slide: 'カード' } }
const track = ref<HTMLDivElement | null>(null)
const activeId = ref(props.slides[0]?.id)
const active = computed(() => Math.max(0, props.slides.findIndex(slide => slide.id === activeId.value)))
function sync() {
  const node = track.value
  if (node?.clientWidth) activeId.value = props.slides[Math.round(Math.abs(node.scrollLeft) / node.clientWidth)]?.id
}
function go(index: number) {
  const node = track.value
  const slide = node?.children[index]
  if (!slide || !node) return
  node.scrollBy({ left: slide.getBoundingClientRect().left - node.getBoundingClientRect().left, behavior: 'instant' })
  sync()
}
</script>
<template><section v-if="slides.length" :aria-label="label" class="grid min-w-0 gap-3">
  <div ref="track" tabindex="0" role="group" :aria-label="label" data-testid="carousel-cards-scroll" class="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-lg" @scroll="sync">
    <div v-for="(slide, i) in slides" :key="slide.id" role="group" :aria-label="copy[locale].slide + ' ' + (i+1) + ' / ' + slides.length" class="w-full min-w-0 shrink-0 snap-start"><slot name="slide" :slide="slide">{{ slide.content }}</slot></div>
  </div>
  <div v-if="slides.length > 1" class="flex flex-wrap items-center justify-end gap-2">
    <span aria-live="polite" aria-atomic="true" class="me-auto text-sm tabular-nums">{{ active + 1 }} / {{ slides.length }}</span>
    <Button v-for="(slide, i) in slides" :key="slide.id" size="icon-sm" variant="outline" :aria-label="copy[locale].slide + ' ' + (i+1)" :aria-current="active === i ? 'true' : undefined" :data-testid="'carousel-card-select-' + i" @click="go(i)">{{ i + 1 }}</Button>
    <Button variant="outline" size="icon" :aria-label="copy[locale].previous" :disabled="active === 0" data-testid="carousel-card-previous" @click="go(active-1)"><Icon :icon="left" class="rtl:rotate-180" /></Button>
    <Button variant="outline" size="icon" :aria-label="copy[locale].next" :disabled="active === slides.length-1" data-testid="carousel-card-next" @click="go(active+1)"><Icon :icon="right" class="rtl:rotate-180" /></Button>
  </div>
</section></template>
