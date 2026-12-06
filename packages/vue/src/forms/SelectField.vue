<script setup lang="ts">
import FieldFrame from './FieldFrame.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const field = defineProps<FieldLabels>()
const model = defineModel<string | string[]>()
</script>
<template>
  <FieldFrame v-bind="field" v-slot="{ control }">
    <select v-model="model" class="ds-control min-h-11 w-full" :data-testid="'form-' + (name || 'option') + '-select'" v-bind="{ ...$attrs, ...control }"><slot /></select>
  </FieldFrame>
</template>
