<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import type { ScrollProgressProps } from './model'
import styles from '../../../../src/components/motion/motion.module.css'
const props = defineProps<ScrollProgressProps>()
const percent = ref(0)
onMounted(() => watch(() => props.targetRef, (element, _, cleanup) => {
  const scroller = element ?? document.scrollingElement ?? document.documentElement
  const target = element ?? window
  let frame = 0
  function measure() {
    frame = 0
    const distance = scroller.scrollHeight - scroller.clientHeight
    percent.value = distance > 0 ? Math.round(100 * Math.min(1, Math.max(0, scroller.scrollTop / distance))) : 100
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(measure) }
  const size = window.ResizeObserver && new ResizeObserver(schedule)
  function observeSize() {
    size?.disconnect()
    size?.observe(scroller)
    for (const child of scroller.children) size?.observe(child)
    schedule()
  }
  const mutation = new MutationObserver(records => {
    if (records.some(record => record.type === 'childList' && record.target === scroller)) observeSize()
    else schedule()
  })
  mutation.observe(scroller, {childList:true, characterData:true, subtree:true})
  observeSize()
  target.addEventListener('scroll', schedule, {passive:true})
  window.addEventListener('resize', schedule)
  cleanup(() => {
    cancelAnimationFrame(frame)
    size?.disconnect()
    mutation.disconnect()
    target.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  })
}, { immediate:true }))
</script>
<template><div :class="styles.progress" data-slot="scroll-progress" :data-source="targetRef ? 'element' : 'document'" role="progressbar"
  :aria-label="label" :aria-valuenow="percent" :aria-valuemin="0" :aria-valuemax="100">
  <span aria-hidden="true" :class="styles.fill" :style="{transform: 'scaleX(' + percent / 100 + ')'}" />
</div></template>
