<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ label: string; hideLabel?: boolean; indeterminate?: boolean }>()
const checked = defineModel<boolean>({ default: false })
</script>

<template>
  <label class="inline-flex cursor-pointer items-center gap-2 text-sm has-disabled:cursor-not-allowed has-disabled:opacity-60">
    <input v-model="checked" type="checkbox" class="ds-control" :indeterminate.prop="indeterminate === true"
      data-testid="checkbox-value-toggle" v-bind="$attrs">
    <span :class="hideLabel && 'sr-only'">{{ label }}</span>
  </label>
</template>
