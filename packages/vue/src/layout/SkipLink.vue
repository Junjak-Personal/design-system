<script setup lang="ts">
import { useLocale } from '../ui/theme'
const props = defineProps<{ targetId: string; label?: string }>()
const locale = useLocale()
const labels = { ko: '본문으로 건너뛰기', en: 'Skip to main content', ja: '本文へ移動' }
function focusMain(event: MouseEvent) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = document.getElementById(props.targetId)
  if (target) { event.preventDefault(); target.focus() }
}
</script>
<template><a :href="'#' + encodeURIComponent(targetId)" data-testid="layout-content-skip" class="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-md focus:border focus:bg-card focus:px-4 focus:py-2 focus:font-medium focus:text-card-foreground" @click="focusMain">{{ label ?? labels[locale] }}</a></template>
