<script setup lang="ts">
import type { Locale } from '../ui/theme'
import Button from '../ui/Button.vue'
import { computed, useId } from 'vue'
import { Icon } from '@iconify/vue'
import { desktopCopy } from '../../../../src/patterns/desktop/copy'
import type { OcrWordRow, OcrResults } from '../../../../src/patterns/desktop/ocr-types'
import close from '@iconify-icons/material-symbols/close'
import OcrWordList from './OcrWordList.vue'
const props = defineProps<{ locale: Locale; results: OcrResults; source: string }>()
const emit = defineEmits<{ hide: []; add: [word: OcrWordRow] }>()
const id = useId()
const copy = computed(() => desktopCopy[props.locale])
</script>

<template>
  <section
    :aria-labelledby="id"
    class="grid w-full max-w-[40rem] gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-md"
  >
    <header class="flex items-center justify-between gap-3">
      <h2 :id="id" class="font-semibold">{{ copy.title }}</h2>
      <Button
        variant="outline"
        size="icon"
        :title="copy.hide"
        :aria-label="copy.hide"
        data-testid="desktop-overlay-hide"
        @click="emit('hide')"
        ><Icon :icon="close" aria-hidden="true"
      /></Button>
    </header>
    <p class="text-sm text-muted-foreground">{{ copy.hint }}</p>
    <details class="rounded-md border border-border px-3 py-2">
      <summary
        class="cursor-pointer text-sm focus-visible:outline-ring"
        data-testid="desktop-original-toggle"
      >
        {{ copy.source }}
      </summary>
      <p lang="ja" class="mt-2 whitespace-pre-line break-words">{{ source }}</p>
    </details>
    <OcrWordList :locale="locale" :results="results" @add="emit('add', $event)" />
    <div v-if="$slots.footer" class="flex justify-end"><slot name="footer" /></div>
  </section>
</template>
