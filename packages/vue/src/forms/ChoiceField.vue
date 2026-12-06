<script setup lang="ts">
import { computed, useId } from 'vue'
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{ label: string; description?: string; name?: string; id?: string; type?: 'checkbox' | 'radio'; value?: string; 'aria-describedby'?: string }>(), { type: 'checkbox' })
const model = defineModel<boolean | string>()
const fallback = useId()
const id = computed(() => props.id || fallback)
</script>
<template>
  <label :for="id" class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border bg-card p-3">
    <input :id="id" class="ds-control" :type="type" :checked="type === 'radio' ? model === value : !!model" :name="name" :value="value"
      :aria-describedby="[props['aria-describedby'], description && id + '-help'].filter(Boolean).join(' ') || undefined"
      :data-testid="'form-' + (name || type) + '-select'" v-bind="$attrs" @change="model = type === 'radio' ? value : ($event.currentTarget as HTMLInputElement).checked">
    <span class="grid min-w-0"><span>{{ label }}</span><span v-if="description" :id="id + '-help'" class="text-sm text-muted-foreground">{{ description }}</span></span>
  </label>
</template>
