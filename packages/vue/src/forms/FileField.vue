<script setup lang="ts">
import { ref, watchPostEffect } from 'vue'
import { Icon } from '@iconify/vue'
import upload from '@iconify-icons/material-symbols/upload-file-outline'
import { useLocale } from '../ui/theme'
import FieldFrame from './FieldFrame.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const field = defineProps<FieldLabels>()
const emit = defineEmits<{ filesChange: [File[]] }>()
const locale = useLocale()
const labels = { ko: ['파일 선택', '선택한 파일 없음'], en: ['Choose files', 'No files selected'], ja: ['ファイルを選択', '選択されたファイルはありません'] }
const input = ref<HTMLInputElement>()
const names = ref<string[]>([])
function sync() {
  const files = Array.from(input.value?.files ?? [])
  names.value = files.map(file => file.name)
  emit('filesChange', files)
}
watchPostEffect(cleanup => {
  const form = input.value?.form
  const reset = () => queueMicrotask(sync)
  form?.addEventListener('reset', reset)
  cleanup(() => form?.removeEventListener('reset', reset))
})
</script>
<template>
  <FieldFrame v-bind="field" v-slot="{ control }">
    <div class="relative flex min-h-14 items-center gap-3 rounded-md border border-dashed bg-card p-2 focus-within:outline-2">
      <span aria-hidden="true" class="inline-flex items-center gap-2 rounded-md border bg-secondary px-3 py-2 text-sm"><Icon :icon="upload" />{{ labels[locale][0] }}</span>
      <span aria-hidden="true" class="truncate text-sm">{{ names.join(', ') || labels[locale][1] }}</span>
      <input ref="input" type="file" data-ds-custom class="absolute inset-0 h-full w-full cursor-pointer opacity-0" :data-testid="'form-' + (name || 'file') + '-select'" v-bind="{ ...$attrs, ...control }" @change="sync">
    </div>
  </FieldFrame>
</template>
