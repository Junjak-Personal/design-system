<script setup lang="ts">
import Button from '../ui/Button.vue'
import { computed, nextTick, ref } from 'vue'
import { Icon } from '@iconify/vue'
import contrast from '@iconify-icons/material-symbols/contrast'
import languageIcon from '@iconify-icons/material-symbols/translate'
import tune from '@iconify-icons/material-symbols/tune'
import chart from '@iconify-icons/material-symbols/bar-chart'
import back from '@iconify-icons/material-symbols/arrow-back'
import { settingsCopy } from '../../../../src/patterns/app/settings/copy'
import { initialQuizSettings } from '../../../../src/patterns/app/settings/preferences'
import { SettingsPickerRow, SettingsRow, SettingsSection } from '../settings'
import { provideThemeLocale, useLocale, type Locale } from '../ui/theme'
import QuizSettingsDetail from './QuizSettingsDetail.vue'
type Appearance = 'system' | 'light' | 'dark'
const props = defineProps<{ locale?: Locale; appearance?: Appearance }>()
const emit = defineEmits<{ 'update:locale': [value: Locale]; 'update:appearance': [value: Appearance] }>()
const inherited = useLocale()
const chosenLanguage = ref<Locale>()
const chosenAppearance = ref<Appearance>()
const locale = computed(() => chosenLanguage.value ?? props.locale ?? inherited.value)
const appearance = computed(() => chosenAppearance.value ?? props.appearance)
provideThemeLocale(locale)
const text = computed(() => settingsCopy[locale.value])
const languages = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
] as const
const appearances = computed(() =>
  (['system', 'light', 'dark'] as const).map((value) => ({ value, label: text.value[value] })),
)
const page = ref<'settings' | 'quiz' | 'statistics'>('settings')
const preferences = ref({ ...initialQuizSettings })
const opener = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)
function openPage(value: 'quiz' | 'statistics', event: MouseEvent) {
  if (event.currentTarget instanceof HTMLButtonElement) opener.value = event.currentTarget
  page.value = value
  if (value === 'statistics') nextTick(() => panel.value?.focus())
}
function backToSettings() {
  page.value = 'settings'
  nextTick(() => opener.value?.focus())
}
function changeLocale(value: Locale) {
  chosenLanguage.value = value
  emit('update:locale', value)
}
function changeAppearance(value: Appearance) {
  chosenAppearance.value = value
  emit('update:appearance', value)
}
</script>

<template>
  <div
    :lang="locale"
    class="ds-theme mx-auto w-full rounded-lg border border-border p-4 sm:p-6"
    :class="page === 'statistics' ? 'max-w-5xl' : 'max-w-xl'"
    :data-appearance="appearance"
  >
    <div :hidden="page !== 'settings'">
      <h1 class="border-b border-border pb-4 text-2xl font-bold tracking-tight">{{ text.title }}</h1>
      <div class="grid gap-7 pt-5">
        <SettingsSection :title="text.study">
          <SettingsRow :label="text.quiz" data-testid="settings-quiz-open" @click="openPage('quiz', $event)"
            ><template #icon><Icon :icon="tune" /></template
          ></SettingsRow>
          <SettingsRow
            v-if="$slots.statistics"
            :label="text.stats"
            data-testid="settings-statistics-open"
            @click="openPage('statistics', $event)"
            ><template #icon><Icon :icon="chart" /></template
          ></SettingsRow>
        </SettingsSection>
        <SettingsSection :title="text.general">
          <SettingsPickerRow
            name="language"
            :label="text.language"
            :options="languages"
            :model-value="locale"
            :close-label="text.close"
            @update:model-value="changeLocale"
            ><template #icon><Icon :icon="languageIcon" /></template
          ></SettingsPickerRow>
          <SettingsPickerRow
            name="theme"
            :label="text.theme"
            :options="appearances"
            :model-value="appearance ?? 'system'"
            :close-label="text.close"
            @update:model-value="changeAppearance"
            ><template #icon><Icon :icon="contrast" /></template
          ></SettingsPickerRow>
        </SettingsSection>
      </div>
    </div>
    <QuizSettingsDetail
      v-if="page === 'quiz'"
      :locale="locale"
      :saved="preferences"
      @save="preferences = $event"
      @back="backToSettings"
    />
    <section v-if="page === 'statistics'" ref="panel" :aria-label="text.stats" tabindex="-1">
      <Button
        size="icon-touch"
        variant="ghost"
        :aria-label="text.back"
        :title="text.back"
        data-testid="settings-statistics-back"
        @click="backToSettings"
        ><Icon :icon="back" class="rtl:rotate-180"
      /></Button>
      <slot name="statistics" />
    </section>
  </div>
</template>
