<script setup lang="ts">
import { useId } from 'vue'
import { Icon } from '@iconify/vue'
import chevron from '@iconify-icons/material-symbols/chevron-right'
import RowContents from './RowContents.vue'
defineOptions({ inheritAttrs: false })
const props = defineProps<{ label: string; description?: string; value?: string }>()
const hint = useId()
</script>

<template>
  <button
    type="button"
    v-bind="$attrs"
    :aria-describedby="
      [$attrs['aria-describedby'], description && hint].filter(Boolean).join(' ') || undefined
    "
    class="flex min-h-[52px] w-full min-w-0 items-center gap-3 bg-card px-4 py-3 text-start text-sm text-foreground enabled:hover:bg-secondary enabled:active:bg-muted focus-visible:relative focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
  >
    <RowContents v-bind="props" :hint-id="hint"
      ><template v-if="$slots.icon" #icon><slot name="icon" /></template
    ></RowContents>
    <Icon
      :icon="chevron"
      aria-hidden="true"
      class="size-icon-inline shrink-0 text-muted-foreground rtl:rotate-180"
    />
  </button>
</template>
