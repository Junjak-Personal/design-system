<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useLocale } from '../ui/theme'
import type { CountUpProps } from './model'
const props = withDefaults(defineProps<CountUpProps>(), { durationMs: 650 })
const locale = useLocale()
const format = computed(() => props.format ?? new Intl.NumberFormat(locale.value))
const final = computed(() => format.value.format(props.value))
const shown = ref<string>()
let current = 0
onMounted(() => watch([() => props.value, () => props.durationMs, format], ([target, duration, formatter], _, cleanup) => {
  const media = matchMedia('(prefers-reduced-motion: no-preference)')
  const from = current
  let frame = 0
  function finish() {
    cancelAnimationFrame(frame)
    current = target
    shown.value = formatter.format(target)
  }
  if (!media.matches || !Number.isFinite(target - from) || !Number.isFinite(duration) || duration <= 0 || target === from) {
    finish()
    return
  }
  const start = performance.now()
  const integral = Number.isInteger(from) && Number.isInteger(target)
  function tick(now: number) {
    const time = Math.max(0, Math.min(1, (now-start) / duration))
    if (time === 1) return finish()
    current = from + (target-from) * (1 - (1-time)**3)
    shown.value = formatter.format(integral ? Math.round(current) : current)
    frame = requestAnimationFrame(tick)
  }
  tick(start)
  media.addEventListener('change', finish)
  cleanup(() => { cancelAnimationFrame(frame); media.removeEventListener('change',finish) })
}, { immediate:true }))
</script>
<template><span class="tabular-nums"><span class="sr-only">{{ final }}</span><span aria-hidden="true">{{ shown ?? final }}</span></span></template>
