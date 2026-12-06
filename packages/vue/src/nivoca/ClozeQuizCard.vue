<script setup lang="ts">
import type { Locale } from '../ui/theme'
import Button from '../ui/Button.vue'
import { copy } from '../../../../src/patterns/app/copy'
import styles from '../../../../src/patterns/app/quiz.module.css'
import type { ClozeQuestion, QuizRating } from '../../../../src/patterns/app/quiz-types'
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import check from '@iconify-icons/material-symbols/check-circle-outline'
import cross from '@iconify-icons/material-symbols/cancel-outline'
const props = defineProps<{ question: ClozeQuestion; locale: Locale }>()
defineEmits<{ rate: [rating: QuizRating] }>()
const selected = ref<number | null>(null)
const text = computed(() => copy[props.locale])
const correct = computed(() => selected.value === props.question.correctIndex)
watch(
  () => props.question.id,
  () => {
    selected.value = null
  },
)
function verdict(index: number) {
  if (selected.value === null) return 'open'
  if (index === props.question.correctIndex) return 'correct'
  return index === selected.value ? 'incorrect' : 'other'
}
</script>

<template>
  <div class="flex flex-1 flex-col">
    <div class="flex-1 px-5 pt-6 pb-8 text-center">
      <p class="text-xs font-semibold tracking-wide text-muted-foreground">{{ text.blank }}</p>
      <p lang="ja" class="mt-5 text-xl leading-relaxed font-semibold">
        {{ question.before
        }}<span :class="styles.blank" :data-revealed="selected !== null"
          ><template v-if="selected !== null">{{ question.choices[question.correctIndex].term }}</template
          ><span v-else class="sr-only">{{ text.blankLabel }}</span></span
        >{{ question.after }}
      </p>
      <div role="status">
        <div v-if="selected !== null" class="mt-5 space-y-1 text-sm">
          <span class="sr-only">{{ correct ? text.correct : text.incorrect }}</span>
          <p lang="ja" class="text-muted-foreground">{{ question.reading }}</p>
          <p>{{ question.meaning }}</p>
        </div>
      </div>
    </div>
    <div class="grid gap-3 px-5 pb-6">
      <Button
        v-for="(choice, index) in question.choices"
        :key="choice.term"
        variant="outline"
        :class="styles.choice"
        :disabled="selected !== null"
        :data-verdict="verdict(index)"
        :data-testid="'daily-quiz-choice-select-' + index"
        @click="selected = index"
      >
        <span class="min-w-0"
          ><span lang="ja" class="block text-base font-semibold">{{ choice.term }}</span>
          <span v-if="selected !== null" class="mt-1 block text-xs font-normal text-muted-foreground"
            ><span lang="ja">{{ choice.reading }}</span> · {{ choice.meaning }}</span
          >
        </span>
        <Icon
          v-if="verdict(index) === 'correct' || verdict(index) === 'incorrect'"
          role="img"
          :icon="index === question.correctIndex ? check : cross"
          :aria-label="index === question.correctIndex ? text.correct : text.incorrect"
        />
      </Button>
    </div>
    <div v-if="selected !== null" class="flex justify-end gap-2 border-t border-border px-5 py-4">
      <Button
        v-if="correct"
        variant="outline"
        class="min-h-11 flex-1"
        data-testid="daily-quiz-easy-submit"
        @click="$emit('rate', 'easy')"
        >{{ text.easy }}</Button
      >
      <Button
        class="min-h-11 flex-1"
        data-testid="daily-quiz-next-submit"
        @click="$emit('rate', correct ? 'good' : 'again')"
        >{{ text.next }}</Button
      >
    </div>
  </div>
</template>
