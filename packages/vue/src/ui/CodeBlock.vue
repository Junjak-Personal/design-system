<script setup lang="ts">
import { useId } from 'vue'
import CopyButton from './CopyButton.vue'
defineProps<{ title: string; code: string; language?: string }>()
const titleId = useId()
</script>
<template><section class="min-w-0 rounded-lg border bg-card">
  <header class="flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3"><h2 :id="titleId" class="font-semibold">{{ title }}</h2><CopyButton :text="code" size="sm" /></header>
  <pre tabindex="0" :aria-labelledby="titleId" data-testid="code-block-scroll" class="max-w-full overflow-x-auto rounded-b-lg bg-secondary p-4 text-sm leading-relaxed"><code :data-language="language">{{ code }}</code></pre>
</section></template>
