<script setup lang="ts" generic="Option extends ChoiceOption">
import type { ChoiceOption } from '../../../src/components/forms/choice-option'
defineProps<{
  name: string
  label: string
  options: readonly Option[]
  disabled?: boolean
  required?: boolean
}>()
const model = defineModel<Option['value'] | null>({ required: true })
</script>

<template>
  <fieldset class="jds-choice-group" :disabled="disabled">
    <legend>{{ label }}</legend>
    <div class="jds-choices">
      <label v-for="(option, index) in options" :key="option.value" class="jds-choice">
        <input type="radio" :name="name" :value="option.value" :checked="model === option.value"
          :required="required" :disabled="option.disabled" :data-testid="name + '-choice-select-' + index"
          @change="model = option.value" />
        <span v-if="$slots.icon" class="jds-choice-icon" aria-hidden="true"><slot name="icon" :option="option" /></span>
        {{ option.label }}
        <span v-if="model === option.value" class="jds-choice-check" aria-hidden="true">✓</span>
      </label>
    </div>
  </fieldset>
</template>
