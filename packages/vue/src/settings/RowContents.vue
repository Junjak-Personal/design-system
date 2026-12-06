<script setup lang="ts">
defineProps<{ label: string; description?: string; value?: string; hintId?: string }>()
</script>

<template>
  <span v-if="$slots.icon" aria-hidden="true" class="shrink-0 text-muted-foreground [&_svg]:size-icon-control"
    ><slot name="icon"
  /></span>
  <span class="grid min-w-0 flex-1 gap-0.5 wrap-anywhere"
    ><span class="font-medium">{{ label }}</span
    ><span
      v-if="description"
      :id="hintId"
      :aria-hidden="hintId ? true : undefined"
      class="text-sm leading-snug text-muted-foreground"
      >{{ description }}</span
    ></span
  >
  <span v-if="value" class="min-w-0 max-w-[40%] text-end wrap-anywhere text-muted-foreground tabular-nums">{{
    value
  }}</span>
</template>
