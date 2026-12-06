<script setup lang="ts">
import { computed } from 'vue'
import Avatar from './Avatar.vue'
import { avatarSizes, type AvatarGroupProps } from './types'
const props = withDefaults(defineProps<AvatarGroupProps>(), { size: 'md', limit: 4 })
const visible = computed(() => props.people.slice(0, Math.max(0, Math.trunc(props.limit))))
const overflow = computed(() => props.people.slice(visible.value.length))
</script>
<template><ul v-if="people.length" :aria-label="label" class="isolate flex items-center ps-1.5">
  <li v-for="person in visible" :key="person.id" class="-ms-1.5 flex"><Avatar :name="person.name" :src="person.src" :initials="person.initials" :size="size" class="ring-2 ring-background" /></li>
  <li v-if="overflow.length" :class="avatarSizes[size]" class="-ms-1.5 inline-flex shrink-0 items-center justify-center rounded-full border bg-card px-1 font-semibold text-foreground tabular-nums ring-2 ring-background">
    <span aria-hidden="true">+{{ overflow.length }}</span><span class="sr-only">{{ overflowLabel(overflow.length) }} · {{ overflow.map(p => p.name).join(', ') }}</span>
  </li>
</ul></template>
