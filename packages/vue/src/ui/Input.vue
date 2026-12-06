<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ type?: string }>()
const model = defineModel<string | number>()
const textControl = computed(() => !['checkbox','radio','color','range','hidden','image','button','reset','submit','file'].includes(props.type ?? 'text'))
function update(event: Event) {
  if (event.target instanceof HTMLInputElement) model.value = event.target.value
}
</script>
<template>
  <input data-slot="input" data-testid="input-field-edit" :type="type" :value="type === 'file' ? undefined : model" class="ds-control"
    :class="textControl && 'h-10 w-full min-w-0 rounded-md border bg-card px-3 py-1 text-base shadow-xs outline-none placeholder:text-muted-foreground disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive'" @input="update" />
</template>
