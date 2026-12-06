<script setup lang="ts" generic="Value extends string">
import { computed } from 'vue'
import { TabsRoot, TabsList, TabsTrigger, TabsContent } from 'reka-ui'
import Button from '../ui/Button.vue'
import type { TabItem } from './types'
const props = defineProps<{ label: string; items: readonly TabItem<Value>[] }>()
const model = defineModel<Value>()
const selected = computed(() => props.items.find(item => !item.disabled && item.value === model.value)?.value ?? props.items.find(item => !item.disabled)?.value)
function choose(value: string | number) {
  const item = props.items.find(candidate => candidate.value === value && !candidate.disabled)
  if (item) model.value = item.value
}
</script>
<template><TabsRoot v-if="items.length" :model-value="selected" class="min-w-0" @update:model-value="choose">
  <TabsList :aria-label="label" loop class="flex min-w-0 gap-1 overflow-x-auto rounded-lg border border-border bg-muted p-1">
    <TabsTrigger v-for="(item, index) in items" :key="item.value" as-child :value="item.value" :disabled="item.disabled">
      <Button variant="outline" :data-testid="'tabs-section-select-' + index" class="relative h-11 border-border bg-background px-4 text-muted-foreground shadow-none aria-selected:border-primary aria-selected:bg-accent aria-selected:text-foreground">{{ item.label }}</Button>
    </TabsTrigger>
  </TabsList>
  <TabsContent v-for="item in items" :key="item.value" :value="item.value" :unmount-on-hide="false" class="mt-4 min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-ring">
    <slot name="panel" :item="item">{{ item.panel }}</slot>
  </TabsContent>
</TabsRoot></template>
