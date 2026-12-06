<script setup lang="ts" generic="Value extends string">
import { computed } from 'vue'
import type { CheckboxListProps } from './field'
const props = defineProps<CheckboxListProps<Value>>()
const model = defineModel<readonly Value[]>({ required: true })
const enabled = computed(() => props.options.filter(option => !option.disabled).map(option => option.value))
const count = computed(() => enabled.value.filter(value => model.value.includes(value)).length)
function change(items: readonly Value[], event: Event) {
  const selected = new Set(model.value)
  const checked = (event.currentTarget as HTMLInputElement).checked
  for (const item of items) {
    if (checked) selected.add(item)
    else selected.delete(item)
  }
  model.value = [...selected]
}
</script>
<template>
  <fieldset :disabled="disabled" class="min-w-0">
    <legend class="mb-2 text-sm font-semibold">{{ label }}</legend>
    <div class="divide-y overflow-hidden rounded-md border bg-card">
      <label v-if="selectAllLabel && options.length" class="flex min-h-11 cursor-pointer items-center gap-3 bg-muted px-3 py-2">
        <input type="checkbox" class="ds-control" :disabled="!enabled.length" :checked="!!enabled.length && count === enabled.length" :indeterminate="count > 0 && count < enabled.length" :data-testid="'checkbox-' + name + '-all'" @change="change(enabled, $event)">{{ selectAllLabel }}
      </label>
      <label v-for="(option, i) in options" :key="option.value" class="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2">
        <input type="checkbox" class="ds-control" :name="name" :value="option.value" :disabled="option.disabled" :checked="model.includes(option.value)"
          :data-testid="'checkbox-' + name + '-select-' + i" @change="change([option.value], $event)">{{ option.label }}
      </label>
      <p v-if="!options.length" class="p-3 text-sm text-muted-foreground" role="status">{{ emptyLabel }}</p>
    </div>
  </fieldset>
</template>
