<script setup lang="ts" generic="Value extends string | number">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import check from '@iconify-icons/material-symbols/check'
import AdaptiveDialog from '../AdaptiveDialog.vue'
import Button from '../ui/Button.vue'
import SettingsRow from './SettingsRow.vue'
defineProps<{
  label: string
  name: string
  options: readonly { value: Value; label: string }[]
  displayValue?: string
  description?: string
  closeLabel: string
}>()
const model = defineModel<Value>({ required: true })
const open = ref(false)
const optionsRoot = ref<HTMLElement | null>(null)
function focusSelected(event: Event) {
  const selected = optionsRoot.value?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
  if (selected) {
    event.preventDefault()
    selected.focus()
  }
}
</script>

<template>
  <AdaptiveDialog
    v-model:open="open"
    :title="label"
    :close-label="closeLabel"
    :description="description"
    @open-auto-focus="focusSelected"
  >
    <template #trigger
      ><SettingsRow
        :label="label"
        :description="description"
        :value="displayValue ?? options.find((option) => option.value === model)?.label"
        :data-testid="'settings-' + name + '-open'"
        ><template v-if="$slots.icon" #icon><slot name="icon" /></template></SettingsRow
    ></template>
    <div ref="optionsRoot" class="grid gap-1.5">
      <Button
        v-for="option in options"
        :key="option.value"
        :variant="option.value === model ? 'secondary' : 'outline'"
        class="min-h-11 justify-between"
        :aria-pressed="option.value === model"
        :data-testid="'settings-' + name + '-select-' + option.value"
        @click="
          model = option.value;
          open = false
        "
        >{{ option.label }}<Icon v-if="model === option.value" :icon="check" aria-hidden="true"
      /></Button>
    </div>
  </AdaptiveDialog>
</template>
