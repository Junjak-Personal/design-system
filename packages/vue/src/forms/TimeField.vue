<script setup lang="ts">
import { ref } from 'vue'
import type { FieldLabels } from './field'
import PickerFrame from './PickerFrame.vue'
import TimePanel from './TimePanel.vue'
defineOptions({ inheritAttrs: false })
const { min, max, step, readonly, placeholder = '--:--', ...field } = defineProps<FieldLabels & { name: string; min?: string; max?: string; step?: number | 'any'; readonly?: boolean; placeholder?: string }>()
const model = defineModel<string>({ default: '' })
const open = ref(false)
function choose(value: string) { model.value = value; open.value = false }
</script>
<template>
  <PickerFrame kind="time" v-model:open="open" v-bind="field" :display="model" :placeholder="placeholder" :readonly="readonly" clearable @clear="choose('')">
    <template #native>
      <input v-model="model" type="time" class="sr-only" tabindex="-1" :min="min" :max="max" :step="step" :name="field.name" :required="field.required" :disabled="field.disabled"
        :readonly="readonly" :aria-label="field.label" :data-testid="'form-' + field.name + '-input'" v-bind="$attrs">
    </template>
    <TimePanel :name="field.name" :initial="model" :min="min" :max="max" :step="step" @apply="choose" @cancel="open = false" />
  </PickerFrame>
</template>
