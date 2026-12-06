<script setup lang="ts">
import { computed, useId } from 'vue'
defineOptions({ inheritAttrs: false })
const props = defineProps<{ label: string; description?: string; name?: string; id?: string; 'aria-describedby'?: string }>()
const model = defineModel<boolean>({ default: false })
const fallback = useId()
const id = computed(() => props.id || fallback)
</script>
<template>
  <label :for="id" class="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-md border bg-card p-3">
    <span class="grid gap-1"><span :id="id + '-label'" class="font-medium">{{ label }}</span><span v-if="description" :id="id + '-help'" class="text-sm text-muted-foreground">{{ description }}</span></span>
    <input :id="id" v-model="model" type="checkbox" role="switch" class="peer sr-only" :name="name" :aria-labelledby="id + '-label'"
      :aria-describedby="[props['aria-describedby'], description && id + '-help'].filter(Boolean).join(' ') || undefined" :data-testid="'form-' + (name || 'switch') + '-toggle'" v-bind="$attrs">
    <span class="track" aria-hidden="true"></span>
  </label>
</template>
<style scoped>
.track { display: inline-flex; align-items: center; inline-size: 2.5rem; block-size: 1.5rem; flex: none; border: 1px solid var(--ds-field-border); border-radius: 1rem; padding: 2px; background: var(--muted-foreground); }
.track::after { content: ''; inline-size: 1.125rem; block-size: 1.125rem; border-radius: 50%; background: var(--background); }
input:checked + .track { justify-content: flex-end; background: var(--primary); }
input:checked + .track::after { background: var(--primary-foreground); }
input:focus-visible + .track { outline: 2px solid var(--accent-foreground); outline-offset: 2px; }
label:has(input:disabled) { cursor: not-allowed; opacity: .55; }
</style>
