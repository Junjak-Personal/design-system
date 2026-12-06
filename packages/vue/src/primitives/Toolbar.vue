<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef } from 'vue'
import { bindToolbar } from '../../../../src/components/primitives/toolbar-focus'

defineProps<{ label: string }>()
const root = useTemplateRef<HTMLElement>('toolbar')
let unbind: ReturnType<typeof bindToolbar>
onMounted(() => { if (root.value) unbind = bindToolbar(root.value) })
onBeforeUnmount(() => unbind?.())
</script>

<template>
  <div ref="toolbar" role="toolbar" :aria-label="label" aria-orientation="horizontal" focusgroup="toolbar wrap"
    class="flex flex-wrap items-center gap-1 rounded-md border border-border bg-card p-1">
    <slot />
  </div>
</template>
