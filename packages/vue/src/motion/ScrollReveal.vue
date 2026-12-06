<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef, ref } from 'vue'
import type { ScrollRevealProps } from './model'
import styles from '../../../../src/components/motion/motion.module.css'
withDefaults(defineProps<ScrollRevealProps>(), {effect:'rise', delayStep:0})
const host = useTemplateRef('host')
const phase = ref<'static' | 'pending' | 'entering'>('static')
let dispose: (() => void) | undefined
onMounted(() => {
  const el = host.value
  if (!el || !window.IntersectionObserver || !window.matchMedia) return
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  if (media.matches || el.matches(':focus-within')) return
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect()
      if (phase.value === 'pending') phase.value = 'entering'
    } else phase.value = 'pending'
  })
  function show() { observer.disconnect(); observer.takeRecords(); phase.value = 'static' }
  observer.observe(el)
  el.addEventListener('focusin', show)
  media.addEventListener('change', show)
  dispose = () => { observer.disconnect(); el.removeEventListener('focusin', show); media.removeEventListener('change', show) }
})
onBeforeUnmount(() => dispose?.())
</script>
<template>
  <div ref="host" data-slot="scroll-reveal" :data-effect="effect" :data-delay-step="delayStep" :data-state="phase === 'pending' ? 'pending' : 'visible'"
    :class="[styles.reveal, phase === 'entering' && styles.entering]" @animationend.self="phase = 'static'"><slot /></div>
</template>
