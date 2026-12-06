<script setup lang="ts">
import { computed, useId } from 'vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const props = defineProps<FieldLabels>()
const generated = useId()
const fieldId = computed(() => props.id ?? generated)
const attributes = computed(() => ({
  name: props.name,
  id: fieldId.value,
  required: props.required,
  disabled: props.disabled,
  'aria-invalid': props.error ? true : props['aria-invalid'],
  'aria-describedby': [props['aria-describedby'], props.description && fieldId.value + '-help', props.error && fieldId.value + '-error'].filter(Boolean).join(' ') || undefined,
}))
</script>

<template>
  <div class="grid min-w-0 gap-2">
    <label :for="fieldId" class="text-sm font-medium">{{ label }}<span v-if="required" aria-hidden="true" class="ms-1">*</span></label>
    <slot :control="attributes" />
    <p v-if="description" :id="fieldId + '-help'" class="text-sm text-muted-foreground">{{ description }}</p>
    <p v-if="error" :id="fieldId + '-error'" class="text-sm font-medium text-destructive" role="alert">{{ error }}</p>
  </div>
</template>
