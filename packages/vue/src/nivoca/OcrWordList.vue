<script setup lang="ts">
import type { Locale } from '../ui/theme'
import Button from '../ui/Button.vue'
import { computed, useId } from 'vue'
import { Icon } from '@iconify/vue'
import { desktopCopy } from '../../../../src/patterns/desktop/copy'
import type { OcrWordRow, OcrResults } from '../../../../src/patterns/desktop/ocr-types'
import plus from '@iconify-icons/material-symbols/add'
import check from '@iconify-icons/material-symbols/check'
const props = defineProps<{ locale: Locale; results: OcrResults }>()
const emit = defineEmits<{ add: [word: OcrWordRow] }>()
const id = useId()
const copy = computed(() => desktopCopy[props.locale])
</script>

<template>
  <section :aria-labelledby="id">
    <header class="flex items-baseline justify-between gap-3">
      <h3 :id="id" class="text-base font-semibold">{{ copy.words }}</h3>
      <span v-if="results.status === 'ready'" role="status" class="text-sm text-muted-foreground">{{
        copy.count(results.words.length)
      }}</span>
    </header>
    <div
      v-if="results.status === 'loading'"
      role="status"
      class="mt-2 grid gap-2 text-sm text-muted-foreground"
    >
      {{ copy.loading }}
      <div
        v-for="i in 2"
        :key="i"
        aria-hidden="true"
        class="h-10 rounded-md bg-muted motion-safe:animate-pulse"
      />
    </div>
    <div
      v-else-if="results.status === 'error'"
      class="flex flex-wrap items-center justify-between gap-3 py-5"
    >
      <p role="alert" class="text-sm text-muted-foreground">{{ copy.error }}</p>
      <Button variant="outline" data-testid="desktop-results-retry" @click="results.onRetry">{{
        copy.retry
      }}</Button>
    </div>
    <p v-else-if="!results.words.length" role="status" class="py-6 text-sm text-muted-foreground">
      {{ copy.empty }}
    </p>
    <ul v-else class="mt-2 list-none p-0">
      <li
        v-for="(word, i) in results.words"
        :key="word.id"
        class="flex items-center justify-between gap-3 border-b border-border py-3"
      >
        <div class="min-w-0 break-words">
          <strong lang="ja" class="block font-semibold">{{ word.term }}</strong
          ><span
            v-if="word.reading && word.reading !== word.term"
            lang="ja"
            class="block text-xs text-muted-foreground"
            >{{ word.reading }}</span
          ><span class="block text-sm text-muted-foreground">{{ word.meaning }}</span>
        </div>
        <Button
          variant="outline"
          :aria-label="word.term + ' · ' + (word.saved ? copy.added : copy.add)"
          :data-testid="'desktop-word-add-' + i"
          @click="emit('add', word)"
          ><Icon :icon="word.saved ? check : plus" aria-hidden="true" />{{
            word.saved ? copy.added : copy.add
          }}</Button
        >
      </li>
    </ul>
  </section>
</template>
