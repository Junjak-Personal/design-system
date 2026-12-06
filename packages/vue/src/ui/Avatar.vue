<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import person from '@iconify-icons/material-symbols/person-outline'
import { avatarSizes, type AvatarProps } from './types'
const props = withDefaults(defineProps<AvatarProps>(), { size: 'md' })
const failed = ref(false)
watch(() => props.src, () => { failed.value = false })
const letters = computed(() => {
  if (props.initials !== undefined) return props.initials
  const words = props.name.trim().split(/\s+/)
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  const first = (word: string) => segmenter.segment(word)[Symbol.iterator]().next().value?.segment ?? ''
  return (first(words[0]) + (words.length > 1 ? first(words[words.length - 1]) : '')).toLocaleUpperCase()
})
</script>
<template><span role="img" :aria-label="name" :class="avatarSizes[size]" class="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary font-semibold text-secondary-foreground">
  <span aria-hidden="true"><template v-if="letters">{{ letters }}</template><Icon v-else :icon="person" /></span>
  <img v-if="src && !failed" :key="src" alt="" :src="src" class="absolute inset-0 size-full rounded-full bg-muted object-cover" @error="failed = true" />
</span></template>
