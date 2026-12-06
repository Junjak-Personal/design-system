<script setup lang="ts">
import type { Locale } from '../ui/theme'
import Button from '../ui/Button.vue'
import { computed, nextTick, ref, useId, watch } from 'vue'
import { Icon } from '@iconify/vue'
import back from '@iconify-icons/material-symbols/arrow-back'
import previous from '@iconify-icons/material-symbols/chevron-left'
import next from '@iconify-icons/material-symbols/chevron-right'
import show from '@iconify-icons/material-symbols/visibility-outline'
import hide from '@iconify-icons/material-symbols/visibility-off-outline'
import { labels } from '../../../../src/patterns/app/word-detail/copy'
import type { WordDetailState } from '../../../../src/patterns/app/word-detail/word-types'
import AppHeader from '../layout/AppHeader.vue'
import FeedbackState from '../layout/FeedbackState.vue'
import ActionBar from '../layout/ActionBar.vue'
import AdaptiveDialog from '../AdaptiveDialog.vue'
import DetailSection from '../detail/DetailSection.vue'
import WordExamples from './WordExamples.vue'
const props = defineProps<{ locale: Locale; state: WordDetailState }>()
const emit = defineEmits<{ back: [] }>()
const text = computed(() => labels[props.locale])
const word = computed(() => (props.state.kind === 'ready' ? props.state.word : null))
const revealed = ref(true)
const details = useId()
const character = ref('')
const opener = ref<HTMLButtonElement | null>(null)
const kanji = computed(() => word.value?.kanji.find((entry) => entry.character === character.value))
watch(
  () => word.value?.id,
  () => {
    character.value = ''
  },
)
function openKanji(value: string, event: MouseEvent) {
  if (event.currentTarget instanceof HTMLButtonElement) opener.value = event.currentTarget
  character.value = value
}
function closeKanji(open: boolean) {
  if (open) return
  character.value = ''
  nextTick(() => opener.value?.focus())
}
</script>

<template>
  <article
    :lang="locale"
    class="mx-auto w-full max-w-2xl wrap-anywhere rounded-xl border border-border bg-card text-card-foreground"
  >
    <AppHeader :title="text.title">
      <template #leading
        ><Button
          variant="ghost"
          size="icon-touch"
          :aria-label="text.back"
          :title="text.back"
          data-testid="word-detail-list-open"
          @click="emit('back')"
          ><Icon :icon="back" /></Button
      ></template>
      <template v-if="$slots.headerActions" #actions><slot name="headerActions" /></template>
    </AppHeader>
    <div v-if="state.kind !== 'ready'" class="p-5">
      <FeedbackState
        v-if="state.kind === 'error'"
        kind="error"
        :title="text.error"
        :retry-label="text.retry"
        @retry="state.onRetry"
      />
      <FeedbackState v-else :kind="state.kind" :title="text[state.kind]" />
    </div>
    <template v-else-if="word">
      <div class="px-4 pt-4 sm:px-6">
        <div
          class="relative grid min-h-48 place-items-center rounded-lg bg-secondary px-14 pt-14 pb-8 text-center"
        >
          <Button
            variant="ghost"
            size="icon-sm"
            class="absolute end-2 top-2"
            :aria-label="revealed ? text.hide : text.show"
            :aria-expanded="revealed"
            :aria-controls="details"
            data-testid="word-detail-info-toggle"
            @click="revealed = !revealed"
            ><Icon :icon="revealed ? hide : show"
          /></Button>
          <Button
            variant="ghost"
            size="icon-sm"
            class="absolute start-2 top-1/2 -translate-y-1/2"
            :aria-label="text.prev"
            :disabled="!state.onPrevious"
            data-testid="word-detail-previous-open"
            @click="state.onPrevious?.()"
            ><Icon :icon="previous"
          /></Button>
          <div :id="details" class="grid min-w-0 justify-items-center gap-1">
            <p lang="ja" class="text-sm text-muted-foreground">
              <template v-if="revealed">{{ word.reading }}</template
              ><span v-else aria-hidden="true">•••</span>
            </p>
            <h2
              lang="ja"
              :aria-label="word.term"
              data-testid="word-detail-term-value"
              class="break-words text-[2.625rem] leading-tight font-bold"
            >
              <template v-for="(glyph, i) in Array.from(word.term)" :key="i"
                ><button
                  v-if="word.kanji.some((entry) => entry.character === glyph)"
                  type="button"
                  :aria-label="text.kanji + ' · ' + glyph"
                  aria-haspopup="dialog"
                  :data-testid="'word-detail-kanji-open-' + i"
                  class="cursor-pointer border-b-2 border-dotted border-muted-foreground hover:text-accent-foreground"
                  @click="openKanji(glyph, $event)"
                >
                  {{ glyph }}</button
                ><template v-else>{{ glyph }}</template></template
              >
            </h2>
            <p class="text-base font-medium text-accent-foreground">
              <template v-if="revealed">{{ word.meaning }}</template
              ><span v-else aria-hidden="true">•••</span>
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            class="absolute end-2 top-1/2 -translate-y-1/2"
            :aria-label="text.next"
            :disabled="!state.onNext"
            data-testid="word-detail-next-open"
            @click="state.onNext?.()"
            ><Icon :icon="next"
          /></Button>
        </div>
        <dl :aria-label="text.metadata" class="mt-5 grid grid-cols-3 gap-3 border-t border-border py-5">
          <div
            v-for="entry in [
              [text.level, word.level ?? text.unclassified],
              [text.source, word.source.kind === 'owned' ? text.owned : text.subscribed],
              [text.created, word.createdOn],
            ]"
            :key="entry[0]"
            class="min-w-0"
          >
            <dt class="mb-2 text-xs font-semibold text-muted-foreground">{{ entry[0] }}</dt>
            <dd class="break-words text-sm font-medium">{{ entry[1] }}</dd>
          </div>
        </dl>
        <DetailSection :title="text.study"
          ><dl class="grid grid-cols-2 gap-3">
            <div
              v-for="entry in [
                [text.reviews, word.reviewCount],
                [text.nextReview, word.nextReview],
              ]"
              :key="entry[0]"
              class="rounded-lg bg-secondary px-4 py-3"
            >
              <dt class="text-xs font-medium text-muted-foreground">{{ entry[0] }}</dt>
              <dd class="mt-1 text-base font-semibold">{{ entry[1] }}</dd>
            </div>
          </dl></DetailSection
        >
        <DetailSection :title="text.tags"
          ><div v-if="word.tags.length" class="flex flex-wrap gap-2">
            <Button
              v-for="(tag, i) in word.tags"
              :key="tag.id"
              variant="secondary"
              size="sm"
              :data-testid="'word-detail-tag-open-' + i"
              @click="state.onOpenTag(tag.id)"
              >{{ tag.label }}</Button
            >
          </div>
          <p v-else class="text-sm text-muted-foreground">{{ text.noTags }}</p></DetailSection
        >
        <DetailSection v-if="word.source.kind === 'owned'" :title="text.books"
          ><div v-if="word.source.books.length" class="flex flex-wrap gap-2">
            <Button
              v-for="(book, i) in word.source.books"
              :key="book.id"
              variant="secondary"
              size="sm"
              :data-testid="'word-detail-book-open-' + i"
              @click="state.onOpenBook(book.id)"
              >{{ book.label }}</Button
            >
          </div>
          <p v-else class="text-sm text-muted-foreground">{{ text.noBooks }}</p></DetailSection
        >
        <DetailSection :title="text.examples"
          ><WordExamples v-if="word.examples.length" :key="word.id" :items="word.examples" group="example" />
          <p v-else class="text-sm text-muted-foreground">{{ text.noExamples }}</p></DetailSection
        >
        <DetailSection v-if="word.idioms.length" :title="text.idioms"
          ><WordExamples :key="word.id" :items="word.idioms" group="idiom"
        /></DetailSection>
      </div>
      <ActionBar v-if="state.onToggleMastered || state.onAddToBook">
        <template v-if="state.onAddToBook" #secondary
          ><Button variant="outline" data-testid="word-detail-book-add" @click="state.onAddToBook">{{
            text.add
          }}</Button></template
        >
        <template v-if="state.onToggleMastered" #primary
          ><Button data-testid="word-detail-mastery-toggle" @click="state.onToggleMastered">{{
            word.mastered ? text.unmaster : text.master
          }}</Button></template
        >
      </ActionBar>
      <AdaptiveDialog :open="!!kanji" :title="text.kanji" :close-label="text.close" @update:open="closeKanji">
        <div v-if="kanji" class="grid gap-4">
          <div class="flex items-center gap-4">
            <span lang="ja" class="text-5xl font-bold">{{ kanji.character }}</span>
            <p>{{ kanji.meaning }}</p>
          </div>
          <dl class="grid grid-cols-3 gap-3 border-t pt-4">
            <div
              v-for="entry in [
                [text.strokes, kanji.strokes],
                [text.on, kanji.onReading],
                [text.kun, kanji.kunReading],
              ]"
              :key="entry[0]"
            >
              <dt class="text-xs text-muted-foreground">{{ entry[0] }}</dt>
              <dd lang="ja">{{ entry[1] }}</dd>
            </div>
          </dl>
        </div>
      </AdaptiveDialog>
    </template>
  </article>
</template>
