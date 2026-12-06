<script setup lang="ts">
import type { Locale } from '../ui/theme'
import StoreBadge from './StoreBadge.vue'
withDefaults(defineProps<{ locale: Locale; placement?: 'landing' | 'download' }>(), { placement: 'landing' })
const stores = ['appstore', 'android', 'desktop'] as const
</script>

<template>
  <StoreBadge
    v-for="kind in stores"
    :key="kind"
    :kind="kind"
    :locale="locale"
    :test-id="placement + '-' + kind + '-open'"
  />
</template>
