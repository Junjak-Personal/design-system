<script setup lang="ts">
import FieldFrame from './FieldFrame.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const field = defineProps<FieldLabels>()
const model = defineModel<string>({ default: '' })
</script>
<template>
  <FieldFrame v-bind="field" v-slot="{ control }">
    <textarea v-model="model" rows="3" class="ds-control w-full resize-y" :data-testid="'form-' + (name || 'textarea') + '-input'" v-bind="{ ...$attrs, ...control }" />
  </FieldFrame>
</template>
