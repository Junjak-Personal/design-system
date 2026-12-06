<script setup lang="ts">
import RowContents from './RowContents.vue'
const props = defineProps<{ label: string; description?: string; value: string }>()
</script>

<template>
  <div
    class="flex min-h-[52px] w-full min-w-0 items-center gap-3 bg-card px-4 py-3 pe-10 text-start text-sm text-foreground"
  >
    <RowContents v-bind="props"
      ><template v-if="$slots.icon" #icon><slot name="icon" /></template
    ></RowContents>
  </div>
</template>
