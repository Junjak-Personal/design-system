<script setup lang="ts">
import { useLocale } from '../ui/theme'
withDefaults(defineProps<{ label: string; removable?: boolean; onRemove?: () => void; disabled?: boolean; removeTestId?: string; removeLabel?: string }>(), { removeTestId: 'tag-item-remove' })
defineEmits<{ remove: [] }>()
const locale = useLocale()
</script>
<template>
  <span class="inline-flex max-w-full items-center gap-1 rounded-full border bg-secondary px-2.5 py-1 text-xs font-medium">
    <span class="truncate">{{ label }}</span>
    <button v-if="removable || onRemove" type="button" class="rounded-full border bg-card px-1" :aria-label="removeLabel ?? ({ ko: label + ' 태그 삭제', en: 'Remove ' + label + ' tag', ja: label + 'タグを削除' }[locale])" :disabled="disabled"
      :data-testid="removeTestId" @click="$emit('remove')">×</button>
  </span>
</template>
