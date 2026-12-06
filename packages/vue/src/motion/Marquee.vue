<script setup lang="ts">
import {ref} from 'vue'
import {useLocale} from '../ui/theme'
import styles from '../../../../src/components/motion/marquee.module.css'
defineProps<{label:string; items:readonly string[]}>()
const locale = useLocale()
const controls = {ko:['흐름 멈추기','다시 흐르게 하기'], en:['Pause scrolling','Resume scrolling'], ja:['スクロールを停止','スクロールを再開']}
const paused = ref(false)
</script>
<template><section v-if="items.length" :aria-label="label" class="grid min-w-0 gap-2">
  <div :class="styles.viewport" :data-paused="paused"><div :class="styles.track">
    <ul v-for="n in 2" :key="n" :aria-label="n === 1 ? label : undefined" :aria-hidden="n === 2 ? true : undefined" :class="styles.row">
      <li v-for="(item,i) in items" :key="i" dir="auto" class="rounded-md border bg-card px-3 py-1.5 text-sm">{{ item }}</li>
    </ul>
  </div></div>
  <button type="button" class="hidden justify-self-end rounded-md border px-3 py-1 motion-safe:inline-flex" data-testid="marquee-motion-toggle" @click="paused = !paused">{{ controls[locale][paused ? 1 : 0] }}</button>
</section></template>
