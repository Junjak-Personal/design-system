<script setup lang="ts">
import Header from '../layout/Header.vue'
import type { HeaderProps } from '../layout/types'
const props = withDefaults(defineProps<Omit<HeaderProps, 'testPrefix' | 'collapsible'>>(), { sticky: true })
</script>

<template>
  <Header v-bind="props" :collapsible="!!props.menuLabel" test-prefix="promotion">
    <template v-if="$slots.brand" #brand><slot name="brand" /></template>
    <template v-if="$slots.action" #action><slot name="action" /></template>
  </Header>
</template>
