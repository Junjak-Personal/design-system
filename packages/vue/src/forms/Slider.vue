<script setup lang="ts">
import { computed, useId } from 'vue'
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{ label: string; id?: string; name?: string; min?: number; max?: number; step?: number | 'any'; disabled?: boolean; valueText?: string }>(), { min: 0, max: 100 })
const model = defineModel<number>({ required: true })
const fallback = useId()
const fill = computed(() => props.max > props.min ? Math.min(100, Math.max(0, (model.value - props.min) / (props.max - props.min) * 100)) : 0)
</script>
<template>
  <div class="grid gap-1">
    <div class="flex justify-between gap-2 text-sm font-medium"><label :for="id || fallback">{{ label }}</label><span aria-hidden="true">{{ valueText ?? model }}</span></div>
    <input v-model.number="model" type="range" class="ds-control min-h-9 w-full" :min="min" :max="max" :step="step" :id="id || fallback" :name="name" :disabled="disabled"
      :style="{ '--ds-range-fill': fill + '%' }" :aria-valuetext="valueText" :data-testid="'form-' + (name || 'range') + '-change'" v-bind="$attrs">
  </div>
</template>
