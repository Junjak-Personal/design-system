<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import contentCopy from '@iconify-icons/material-symbols/content-copy-outline'
import Button from './Button.vue'
import { useLocale } from './theme'
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{ text: string; label?: string; copiedLabel?: string; manualLabel?: string;
  variant?: 'default' | 'outline' | 'secondary'; size?: 'default' | 'sm' | 'lg';
  getFallbackField?: () => HTMLInputElement | HTMLTextAreaElement | null }>(), { variant: 'outline' })
const locale = useLocale()
const strings = computed(() => copyLabels[locale.value])
const field = ref<HTMLTextAreaElement | null>(null)
const result = ref<'idle' | 'copied' | 'selected' | 'manual'>('idle')
let request = 0
let timer: ReturnType<typeof setTimeout> | undefined
function reset() { request++; clearTimeout(timer); result.value = 'idle' }
watch(() => props.text, reset)
onBeforeUnmount(reset)
async function copy() {
  reset()
  const id = request
  try {
    await navigator.clipboard.writeText(props.text)
    if (id !== request) return
    result.value = 'copied'
    timer = setTimeout(reset, 3000)
  } catch {
    if (id !== request) return
    const existing = props.getFallbackField?.()
    if (existing?.isConnected && existing.value === props.text) {
      existing.focus(); existing.select(); result.value = 'selected'
    } else {
      result.value = 'manual'
      await nextTick()
      field.value?.focus(); field.value?.select()
    }
  }
}
const copyLabels = {
  ko: { copy: '복사', copied: '복사했습니다.', manual: '텍스트를 선택했습니다. 복사 단축키나 기기의 복사 메뉴를 사용하세요.' },
  en: { copy: 'Copy', copied: 'Copied.', manual: 'Text selected. Use your copy shortcut or the device’s Copy menu.' },
  ja: { copy: 'コピー', copied: 'コピーしました。', manual: 'テキストを選択しました。ショートカットまたは端末のコピーメニューを使ってください。' },
}
</script>
<template><div class="grid min-w-0 max-w-full justify-items-end gap-1">
  <Button data-testid="copy-text-activate" v-bind="$attrs" :variant="variant" :size="size" @click="copy"><Icon :icon="contentCopy" aria-hidden="true" />{{ label ?? strings.copy }}</Button>
  <span role="status" aria-atomic="true" class="max-w-prose text-end text-sm text-muted-foreground empty:sr-only">{{ result === 'copied' ? copiedLabel ?? strings.copied : result === 'idle' ? '' : manualLabel ?? strings.manual }}</span>
  <textarea v-if="result === 'manual'" ref="field" readonly :value="text" :aria-label="label ?? strings.copy" data-testid="copy-text-select" rows="2" class="w-full min-w-0 rounded-md border bg-card p-2 text-sm" />
</div></template>
