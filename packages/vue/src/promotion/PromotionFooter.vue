<script setup lang="ts">
import Footer from '../layout/Footer.vue'
import type { FooterProps } from '../layout/types'
const props = defineProps<
  Omit<FooterProps, 'testPrefix' | 'variant' | 'groups'> & Required<Pick<FooterProps, 'groups'>>
>()
</script>

<template>
  <Footer v-bind="props" test-prefix="promotion-footer">
    <template v-if="$slots.brand" #brand><slot name="brand" /></template>
    <template v-if="$slots.description" #description><slot name="description" /></template>
    <template v-if="$slots.legal" #legal><slot name="legal" /></template>
    <template v-if="$slots.utility" #utility><slot name="utility" /></template>
  </Footer>
</template>
