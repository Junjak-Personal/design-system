<script setup lang="ts">
import type { Locale } from '../ui/theme'
import Button from '../ui/Button.vue'
import { computed, onMounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import arrowBack from '@iconify-icons/material-symbols/arrow-back'
import { settingsCopy } from '../../../../src/patterns/app/settings/copy'
import {
  dayOptions,
  exampleOptions,
  type QuizPreferences,
} from '../../../../src/patterns/app/settings/preferences'
import AdaptiveDialog from '../AdaptiveDialog.vue'
import ActionBar from '../layout/ActionBar.vue'
import { SettingsPickerRow, SettingsSection, SettingsValueRow } from '../settings'
import TimeField from '../forms/TimeField.vue'
import SwitchRow from '../forms/SwitchRow.vue'
const props = defineProps<{ locale: Locale; saved: QuizPreferences }>()
const emit = defineEmits<{ save: [value: QuizPreferences]; back: [] }>()
const draft = ref({ ...props.saved })
const savedNotice = ref(false)
const confirmExit = ref(false)
const title = ref<HTMLHeadingElement | null>(null)
const text = computed(() => settingsCopy[props.locale])
const dirty = computed(() =>
  (Object.keys(props.saved) as (keyof QuizPreferences)[]).some(
    (key) => draft.value[key] !== props.saved[key],
  ),
)
const exampleCount = computed(() => Math.round((draft.value.daily * draft.value.example) / 100))
const reserveOptions = computed(() =>
  [0, 10, 20, 30, 40, 50].map((value) => ({ value, label: value ? value + '%' : text.value.auto })),
)
const levelOptions = computed(() =>
  [0, 5, 4, 3, 2, 1].map((value) => ({ value, label: value ? 'N' + value : text.value.all })),
)
const followOptions = computed(() =>
  [0, 2, 3, 6, 12].map((value) => ({ value, label: value ? text.value.after(value) : text.value.off })),
)
onMounted(() => title.value?.focus())
function edit(changes: Partial<QuizPreferences>) {
  Object.assign(draft.value, changes)
  savedNotice.value = false
}
function save() {
  if (!dirty.value || !draft.value.start) return
  emit('save', { ...draft.value })
  savedNotice.value = true
}
</script>

<template>
  <header class="flex items-center gap-3 border-b border-border pb-4">
    <Button
      size="icon-touch"
      variant="ghost"
      :aria-label="text.back"
      :title="text.back"
      data-testid="settings-quiz-back"
      @click="dirty ? (confirmExit = true) : emit('back')"
      ><Icon :icon="arrowBack" class="rtl:rotate-180"
    /></Button>
    <h1 ref="title" tabindex="-1" class="text-2xl font-bold tracking-tight">{{ text.quiz }}</h1>
  </header>
  <form class="grid gap-6 pt-5" @submit.prevent="save">
    <SettingsSection :title="text.volume">
      <div class="p-3">
        <TimeField
          name="study-start"
          :label="text.start"
          :model-value="draft.start"
          required
          @update:model-value="edit({ start: $event })"
        />
      </div>
      <SettingsPickerRow
        name="daily"
        :label="text.daily"
        :model-value="draft.daily"
        :options="dayOptions"
        :close-label="text.close"
        @update:model-value="edit({ daily: $event })"
      />
      <SettingsPickerRow
        name="reserve"
        :label="text.reserve"
        :model-value="draft.reserve"
        :options="reserveOptions"
        :close-label="text.close"
        @update:model-value="edit({ reserve: $event })"
      />
    </SettingsSection>
    <SettingsSection :title="text.mix">
      <SettingsValueRow
        :label="text.word"
        :value="100 - draft.example + '% · ' + text.count(draft.daily - exampleCount)"
      />
      <SettingsPickerRow
        name="example"
        :label="text.example"
        :model-value="draft.example"
        :options="exampleOptions"
        :display-value="draft.example + '% · ' + text.count(exampleCount)"
        :close-label="text.close"
        @update:model-value="edit({ example: $event })"
      />
    </SettingsSection>
    <SettingsSection :title="text.scope"
      ><SettingsPickerRow
        name="level"
        :label="text.level"
        :model-value="draft.level"
        :options="levelOptions"
        :close-label="text.close"
        @update:model-value="edit({ level: $event })"
    /></SettingsSection>
    <SettingsSection :title="text.reminders">
      <SwitchRow
        name="study-reminder"
        :label="text.notify"
        :model-value="draft.notify"
        @update:model-value="edit({ notify: $event })"
      />
      <SettingsPickerRow
        name="follow"
        :description="text.followHelp"
        :label="text.follow"
        :model-value="draft.follow"
        :options="followOptions"
        :close-label="text.close"
        @update:model-value="edit({ follow: $event })"
      />
    </SettingsSection>
    <ActionBar position="sticky">
      <template #secondary
        ><span role="status" class="self-center text-sm text-muted-foreground empty:sr-only">{{
          savedNotice ? text.saved : ''
        }}</span></template
      >
      <template #primary
        ><Button type="submit" :disabled="!dirty || !draft.start" data-testid="settings-quiz-save">{{
          text.save
        }}</Button></template
      >
    </ActionBar>
  </form>
  <AdaptiveDialog
    v-model:open="confirmExit"
    variant="dialog"
    :title="text.unsaved"
    :close-label="text.close"
    :description="text.confirm"
  >
    <template #footer
      ><Button variant="destructive" data-testid="settings-changes-discard" @click="emit('back')">{{
        text.discard
      }}</Button
      ><Button data-testid="settings-changes-keep" @click="confirmExit = false">{{
        text.stay
      }}</Button></template
    >
  </AdaptiveDialog>
</template>
