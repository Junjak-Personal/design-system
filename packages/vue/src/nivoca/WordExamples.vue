<script setup lang="ts">
import type { WordDetailExample } from '../../../../src/patterns/app/word-detail/word-types'
defineProps<{ items: readonly WordDetailExample[]; group: 'example' | 'idiom' }>()
</script>

<template>
  <div class="grid gap-2">
    <details
      v-for="(item, i) in items"
      :key="item.sentence"
      class="rounded-lg border border-border bg-secondary px-4"
    >
      <summary
        lang="ja"
        class="cursor-pointer rounded-sm py-3 text-base font-medium marker:text-muted-foreground"
        :data-testid="'word-detail-' + group + '-toggle-' + i"
      >
        {{ item.sentence }}
      </summary>
      <div class="grid gap-1 pb-3">
        <p lang="ja" class="text-sm text-muted-foreground">{{ item.reading }}</p>
        <p class="text-sm text-accent-foreground">{{ item.meaning }}</p>
      </div>
    </details>
  </div>
</template>
