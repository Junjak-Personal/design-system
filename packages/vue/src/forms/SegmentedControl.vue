<script setup lang="ts" generic="Option extends ChoiceOption & { icon?: IconifyIcon }">
import type { ChoiceOption } from '../../../../src/components/forms/choice-option'
import { Icon, type IconifyIcon } from '@iconify/vue'
import { useId } from 'vue'
defineProps<{ name?: string; label: string; options: readonly Option[]; required?: boolean; disabled?: boolean }>()
const model = defineModel<Option['value'] | null>({ default: null })
const group = useId()
</script>
<template>
  <fieldset class="min-w-0" :disabled="disabled">
    <legend class="mb-2 text-sm font-medium">{{ label }}</legend>
    <div class="flex flex-wrap gap-2">
      <label v-for="(option, i) in options" :key="option.value" class="cursor-pointer has-[:disabled]:cursor-not-allowed">
        <input class="peer sr-only" type="radio" :name="name || group" :form="name ? undefined : group + '-standalone'" :value="option.value" :checked="model === option.value" :required="required" :disabled="option.disabled"
          :data-testid="'form-' + (name || 'segment') + '-select-' + i" @change="model = option.value">
        <span class="inline-flex min-h-10 items-center gap-2 rounded-md border border-input bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-disabled:opacity-50">
          <span v-if="$slots.icon || option.icon" aria-hidden="true" class="inline-flex shrink-0"><slot name="icon" :option="option"><Icon v-if="option.icon" :icon="option.icon" /></slot></span>
          {{ option.label }}
        </span>
      </label>
    </div>
  </fieldset>
</template>
