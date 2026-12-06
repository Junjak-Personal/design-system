<script setup lang="ts">
import { Icon } from '@iconify/vue'
import removeIcon from '@iconify-icons/material-symbols/close-rounded'
import { computed, ref } from 'vue'
import BeerHopProfile from './BeerHopProfile.vue'
import WhiskyTastingTimeline from './WhiskyTastingTimeline.vue'
import type { WhiskyStageNotes } from '../../../../src/components/charts/tasting-signatures'
import EChart from './EChart.vue'
import MatrixPicker from '../forms/MatrixPicker.vue'
import type { MatrixPoint } from '../../../../src/components/forms/matrix-model'
import { recordedTaste, sakeMatrixOptions, tastePosition, type SakeTastePoint } from '../../../../src/components/forms/sake-matrix'
import { useLocale } from '../ui/theme'
import { aromaOption, changeIntensity, changeTastingNote, addTastingAttribute, removeTastingAttribute, visibleTastingRows, tastingCopy, tastingRows, tastingScale, type TastingExtraAttribute, type TastingNotes, type TastingProfileProps, type TastingScores } from '../../../../src/components/charts/tasting-profile'
import styles from '../../../../src/components/charts/tasting-profile.module.css'
const props = defineProps<Omit<TastingProfileProps,'scores' | 'notes' | 'attributes' | 'sakePoint' | 'whiskyStageNotes'> & {editable?: boolean}>()
const whiskyStageNotes = defineModel<WhiskyStageNotes>('whiskyStageNotes')
const scores = defineModel<TastingScores>('scores', {required:true})
const notes = defineModel<TastingNotes>('notes')
const sakePoint = defineModel<MatrixPoint | SakeTastePoint | null>('sakePoint', {default:null})
const attributes = defineModel<readonly TastingExtraAttribute[]>('attributes')
const group = ref<TastingExtraAttribute['group']>('aroma')
const name = ref('')
const locale = useLocale()
const text = computed(() => tastingCopy[locale.value])
const allRows = computed(() => tastingRows(props.beverage, locale.value, attributes.value))
const rows = computed(() => visibleTastingRows(allRows.value, attributes.value))
const option = computed(() => aromaOption(rows.value.aroma, scores.value))
const taste = computed(() => recordedTaste(sakePoint.value))
const matrix = computed(() => sakeMatrixOptions(locale.value))
const next = computed(() => addTastingAttribute(allRows.value, attributes.value, group.value, name.value))
function addAttribute() {
  if (!next.value) return
  attributes.value = next.value
  name.value = ''
}
function submitName(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  addAttribute()
}
function editNote(key: string, event: Event) {
  if (event.currentTarget instanceof HTMLInputElement) notes.value = changeTastingNote(notes.value, key, event.currentTarget.value)
}
function edit(key: string, event: Event) {
  if (event.currentTarget instanceof HTMLSelectElement) scores.value = changeIntensity(scores.value, key, event.currentTarget.value)
}
</script>
<template>
  <figure :class="styles.panel">
    <figcaption :class="styles.head"><strong :class="styles.title">{{ label }}</strong><span :class="styles.scale">{{ text.scale }}</span></figcaption>
    <BeerHopProfile v-if="beverage === 'beer'" v-model:scores="scores" :editable="editable" />
    <WhiskyTastingTimeline v-if="beverage === 'whisky'" v-model="whiskyStageNotes" :editable="editable" />
    <div v-if="beverage === 'sake'" :class="styles.matrix">
      <MatrixPicker v-bind="matrix" :model-value="taste" @update:model-value="point => sakePoint = point && tastePosition(point)" :disabled="!editable" />
      <p v-if="!taste" :class="styles.empty">{{ text.unrated }}</p>
      <button v-if="taste && editable" type="button" :class="styles.add" data-testid="tasting-position-clear" @click="sakePoint = null">{{ text.clear }}</button>
    </div>
    <section v-for="group in (['aroma','palate'] as const)" :key="group" :class="group === 'palate' ? styles.palate : undefined">
      <h3 :class="styles.sectionTitle">{{ text[group] }}</h3>
      <div :class="group === 'aroma' ? styles.aroma : undefined">
        <div v-if="group === 'aroma'" :class="styles.plot">
          <EChart v-if="rows.aroma.length" :label="label + ' · ' + text.aroma" :option="option" />
          <p v-if="rows.aroma.every(row => scores[row.key] === undefined)" :class="styles.empty">{{ text.empty }}</p>
        </div>
        <component :is="group === 'palate' && beverage === 'sake' ? 'details' : 'div'"
          :open="group === 'palate' && beverage === 'sake' && (expandPalateDetails || editable || !taste) || undefined">
          <summary v-if="group === 'palate' && beverage === 'sake'" :class="styles.detailsTitle" data-testid="tasting-details-toggle">{{ text.details }}</summary>
          <p v-if="group === 'palate' && !rows.palate.length" :class="styles.empty">{{ text.noPalate }}</p>
          <ul :class="styles.list"><li v-for="row in rows[group]" :key="row.key" :class="styles.row">
          <span :class="styles.attribute"><i v-if="'color' in row" aria-hidden="true" :class="styles.dot" :style="{background:row.color}" />{{ row.label }}
            <input v-if="editable" type="text" :aria-label="row.label + ' · ' + text.note" :placeholder="text.note" :class="styles.noteInput"
              :data-testid="'tasting-' + row.key + '-note'" :value="notes?.[row.key] ?? ''" @input="editNote(row.key,$event)">
            <small v-else-if="notes?.[row.key]" :class="styles.note">{{ notes[row.key] }}</small></span>
          <span v-if="group === 'palate' && !editable" :class="styles.track" aria-hidden="true"><i :class="styles.fill" :style="{width:(scores[row.key] ?? 0) * 20 + '%'}" /></span>
          <span :class="styles.rowActions">
          <select v-if="editable" :aria-label="row.label" :class="styles.input" :value="scores[row.key] ?? ''" :data-testid="'tasting-' + row.key + '-score'" @change="edit(row.key,$event)">
            <option value="">{{ text.unrated }}</option><option v-for="n in tastingScale" :key="n" :value="n">{{ n }} / 5</option>
          </select>
          <span v-else :class="styles.value">{{ scores[row.key] === undefined ? text.unrated : scores[row.key] + ' / 5' }}</span>
          <button v-if="editable" type="button" :class="styles.remove" :aria-label="text.remove(row.label)"
            :title="text.remove(row.label)" :data-testid="'tasting-' + row.key + '-remove'"
            @click="attributes = removeTastingAttribute(attributes, {...row, group})"><Icon :icon="removeIcon" aria-hidden="true" /></button>
          </span>
        </li></ul>
        </component>
      </div>
    </section>
    <div v-if="editable" :class="styles.addRow">
      <select v-model="group" :class="styles.input" :aria-label="text.group" data-testid="tasting-attribute-group">
        <option value="aroma">{{ text.aroma }}</option><option value="palate">{{ text.palate }}</option>
      </select>
      <input v-model="name" :class="styles.input" :aria-label="text.name" :placeholder="text.name" data-testid="tasting-attribute-name" @keydown.enter="submitName">
      <button :class="styles.add" type="button" :disabled="!next" data-testid="tasting-attribute-add" @click="addAttribute">{{ text.add }}</button>
      <small v-if="name.trim() && !next" role="status" :class="styles.note">{{ text.duplicate }}</small>
    </div>
  </figure>
</template>
