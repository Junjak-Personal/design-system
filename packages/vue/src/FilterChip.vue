<script setup lang="ts">
defineProps<{ label: string; disabled?: boolean }>()
const selected = defineModel<boolean>({ required: true })
</script>

<template>
  <button type="button" class="jds-choice" :aria-pressed="selected" :disabled="disabled"
    data-testid="filter-chip-toggle" @click="selected = !selected">
    <span v-if="$slots.icon" class="jds-choice-icon" aria-hidden="true"><slot name="icon" /></span>
    {{ label }}
    <span v-if="selected" class="jds-choice-check" aria-hidden="true">✓</span>
  </button>
</template>
