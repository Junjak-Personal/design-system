<script setup lang="ts">
import { ref } from 'vue'
import PickerFrame from './PickerFrame.vue'
import CalendarPanel from './CalendarPanel.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const { clearable = true, readonly, min, max, placeholder = 'YYYY-MM-DD', ...field } = defineProps<FieldLabels & { name: string; clearable?: boolean; readonly?: boolean; min?: string; max?: string; placeholder?: string }>()
const model = defineModel<string>({ default: '' })
const open = ref(false)
function select(value: string) {
  model.value = value
  open.value = false
}
</script>
<template>
  <PickerFrame v-bind="field" v-model:open="open" :display="model" :placeholder="placeholder" :clearable="clearable" :readonly="readonly" @clear="select('')">
    <template #native="{ control }">
      <input v-model="model" type="date" class="sr-only" tabindex="-1" :min="min" :max="max" :name="field.name" :required="field.required" :disabled="field.disabled" :readonly="readonly"
        :aria-label="field.label" :aria-invalid="control['aria-invalid']" :aria-describedby="control['aria-describedby']" :data-testid="'form-' + field.name + '-input'" v-bind="$attrs"
        @invalid="($event.currentTarget as HTMLInputElement).ownerDocument.getElementById(control.id)?.focus()">
    </template>
    <CalendarPanel :name="field.name" :label="field.label" :value="model" :min="min" :max="max" @select="select" />
  </PickerFrame>
</template>
