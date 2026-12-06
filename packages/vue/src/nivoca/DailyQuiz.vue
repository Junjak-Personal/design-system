<script setup lang="ts">
import type { Locale } from '../ui/theme'
import Button from '../ui/Button.vue'
import { copy } from '../../../../src/patterns/app/copy'
import styles from '../../../../src/patterns/app/quiz.module.css'
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import flame from '@iconify-icons/material-symbols/local-fire-department-outline'
import check from '@iconify-icons/material-symbols/check-circle-outline'
import type { DailyQuizState, QuizRating } from '../../../../src/patterns/app/quiz-types'
import ClozeQuizCard from './ClozeQuizCard.vue'
const props = withDefaults(defineProps<{ locale: Locale; state: DailyQuizState; streakDays?: number }>(), {
  streakDays: 0,
})
const text = computed(() => copy[props.locale])
const ratings: readonly QuizRating[] = ['again', 'good', 'easy']
</script>

<template>
  <section
    :lang="locale"
    :aria-label="text.quiz"
    class="mx-auto flex min-h-[34rem] w-full max-w-[27rem] flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground"
  >
    <header class="flex min-h-[4.5rem] items-center gap-2 px-5 py-3">
      <h2 class="me-auto text-2xl font-bold tracking-tight">{{ text.quiz }}</h2>
      <span v-if="streakDays > 0" :class="styles.streak" :title="text.streak"
        ><Icon :icon="flame" aria-hidden="true" /><span class="sr-only">{{ text.streak }} </span
        >{{ streakDays }}</span
      >
      <span
        v-if="state.kind === 'question'"
        class="rounded-full bg-muted px-3 py-1 text-xs font-semibold tabular-nums"
        >{{ state.position }} / {{ state.total }}</span
      >
    </header>
    <template v-if="state.kind === 'question'">
      <progress
        :class="styles.progress"
        :aria-label="text.progress"
        :value="state.position"
        :max="state.total"
      />
      <ClozeQuizCard :question="state.question" :locale="locale" @rate="state.onRate" />
    </template>
    <div
      v-else
      class="flex flex-1 flex-col items-center justify-center gap-5 border-t border-border p-6 text-center"
    >
      <p
        v-if="state.kind === 'loading'"
        role="status"
        class="flex items-center gap-2 text-sm text-muted-foreground"
      >
        <span
          aria-hidden="true"
          class="size-4 rounded-full border-2 border-t-primary motion-safe:animate-spin"
        />{{ text.loading }}
      </p>
      <template v-else-if="state.kind === 'error'"
        ><p role="alert">{{ text.error }}</p>
        <Button variant="outline" data-testid="daily-quiz-load-retry" @click="state.onRetry">{{
          text.retry
        }}</Button></template
      >
      <p v-else-if="state.kind === 'empty'" role="status">{{ text.empty }}</p>
      <template v-else>
        <Icon :icon="check" aria-hidden="true" class="size-9 text-muted-foreground" />
        <h3 role="status" class="text-xl font-semibold">{{ text.complete }}</h3>
        <dl class="flex divide-x divide-border rounded-xl border py-3">
          <div v-for="rating in ratings" :key="rating" class="min-w-18 px-3">
            <dt class="text-xs text-muted-foreground">{{ text[rating] }}</dt>
            <dd class="mt-1 text-xl font-semibold tabular-nums">{{ state.counts[rating] }}</dd>
          </div>
        </dl>
        <Button variant="outline" data-testid="daily-quiz-session-restart" @click="state.onRestart">{{
          text.restart
        }}</Button>
      </template>
    </div>
  </section>
</template>
