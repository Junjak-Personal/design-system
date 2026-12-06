<script setup lang="ts">
defineProps<{ wide?: boolean }>()
</script>

<template>
  <div
    data-slot="card"
    class="flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground shadow-sm"
    :class="{ '@md:col-span-2': wide }"
  >
    <slot />
  </div>
</template>
