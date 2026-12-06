<script setup lang="ts" generic="Value extends string">
import { computed, ref } from 'vue'
import type { CheckboxListProps } from './field'
import CheckboxList from './CheckboxList.vue'
import Tag from '../tags/Tag.vue'
const { editLabel, ...group } = defineProps<CheckboxListProps<Value> & { editLabel: string }>()
const model = defineModel<readonly Value[]>({ required: true })
const trigger = ref<HTMLElement>()
const selected = computed(() => group.options.filter(option => model.value.includes(option.value)))
function remove(item: Value) {
  model.value = model.value.filter(value => value !== item)
  trigger.value?.focus()
}
</script>
<template>
  <fieldset :disabled="group.disabled" class="grid min-w-0 gap-2">
    <legend class="mb-2 text-sm font-medium">{{ group.label }}</legend>
    <div v-if="selected.length" class="flex flex-wrap gap-1.5">
      <Tag v-for="(item, i) in selected" :key="item.value" :label="item.label" removable :disabled="group.disabled || item.disabled"
        :remove-test-id="'multi-' + group.name + '-remove-' + i" @remove="remove(item.value)" />
    </div>
    <details class="rounded-md border bg-card">
      <summary ref="trigger" class="cursor-pointer px-3 py-2.5 text-sm" :data-testid="'multi-' + group.name + '-open'">{{ editLabel }}</summary>
      <div class="p-2 pt-0"><CheckboxList v-model="model" v-bind="group" /></div>
    </details>
  </fieldset>
</template>
