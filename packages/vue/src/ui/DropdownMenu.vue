<script setup lang="ts">
import { DropdownMenuRoot, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuItem as MenuItem } from 'reka-ui'
import { Icon } from '@iconify/vue'
import check from '@iconify-icons/material-symbols/check'
import chevron from '@iconify-icons/material-symbols/expand-more'
import Button from './Button.vue'
import type { DropdownMenuItem } from './types'
defineProps<{ label: string; items: readonly DropdownMenuItem[]; disabled?: boolean; align?: 'start' | 'end' }>()
</script>
<template><DropdownMenuRoot><DropdownMenuTrigger as-child :disabled="disabled || !items.some(item => !item.disabled)">
  <slot name="trigger"><Button variant="outline" data-testid="dropdown-menu-open">{{ label }}<Icon :icon="chevron" aria-hidden="true" /></Button></slot>
</DropdownMenuTrigger>
<DropdownMenuContent :aria-label="label" :side-offset="4" :align="align ?? 'start'" :collision-padding="8" loop class="z-50 w-56 overflow-y-auto rounded-lg border border-border bg-card p-1 text-card-foreground shadow-md">
  <component :is="item.checked === undefined ? MenuItem : DropdownMenuCheckboxItem" v-for="(item, index) in items" :key="item.id" :disabled="item.disabled" :text-value="item.label" v-bind="item.checked === undefined ? {} : {modelValue: item.checked}" as-child @select="item.onSelect()">
    <Button variant="outline" :disabled="item.disabled" :data-testid="'dropdown-item-select-' + index" :class="item.destructive && 'mt-2 text-destructive'" class="my-0.5 flex min-h-10 w-full justify-start whitespace-normal border-border bg-card px-3 text-start focus-visible:bg-accent">{{ item.label }}<Icon v-if="item.checked" :icon="check" aria-hidden="true" class="ms-auto" /></Button>
  </component>
</DropdownMenuContent></DropdownMenuRoot></template>
