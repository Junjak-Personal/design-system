<script setup lang="ts">
import type { Locale } from '../ui/theme'
import Button from '../ui/Button.vue'
import { copy } from '../../../../src/patterns/app/copy'
import { computed, ref, useId } from 'vue'
import { Icon } from '@iconify/vue'
import eye from '@iconify-icons/material-symbols/visibility-outline'
import eyeOff from '@iconify-icons/material-symbols/visibility-off-outline'
import type { QuizChoice } from '../../../../src/patterns/app/quiz-types'
const props = defineProps<QuizChoice & { locale: Locale; showReading?: boolean; showMeaning?: boolean }>()
const revealed = ref(false)
const id = useId()
const label = computed(() => (revealed.value ? copy[props.locale].hide : copy[props.locale].show))
</script>

<template>
  <article class="rounded-xl border border-secondary bg-card px-4 py-3 text-card-foreground">
    <div class="flex min-h-8 items-center justify-between gap-3">
      <span lang="ja" class="text-base font-semibold">{{ term }}</span>
      <Button
        v-if="!(showReading && showMeaning)"
        variant="ghost"
        size="icon"
        class="size-8 rounded-lg border border-border"
        :title="label"
        :aria-controls="id"
        :aria-expanded="revealed"
        :aria-label="label"
        data-testid="word-card-detail-toggle"
        @click="revealed = !revealed"
        ><Icon :icon="revealed ? eyeOff : eye" aria-hidden="true"
      /></Button>
    </div>
    <div :id="id" :hidden="!revealed && !showReading && !showMeaning" class="space-y-1 pt-1 ps-6">
      <p v-if="revealed || showReading" lang="ja" class="text-xs text-muted-foreground">{{ reading }}</p>
      <p v-if="revealed || showMeaning" :lang="locale" class="text-sm text-foreground">{{ meaning }}</p>
    </div>
  </article>
</template>
