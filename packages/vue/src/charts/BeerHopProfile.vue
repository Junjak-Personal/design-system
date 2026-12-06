<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '../ui/theme'
import { changeIntensity, tastingScale, type TastingScores } from '../../../../src/components/charts/tasting-profile'
import { hopGaugeArc, hopMeasures, signatureCopy } from '../../../../src/components/charts/tasting-signatures'
import styles from '../../../../src/components/charts/tasting-profile.module.css'
defineProps<{editable?: boolean}>()
const scores = defineModel<TastingScores>('scores', {required:true})
const locale = useLocale()
const text = computed(() => signatureCopy[locale.value])
function edit(key: typeof hopMeasures[number], event: Event) {
  if (event.currentTarget instanceof HTMLSelectElement) scores.value = changeIntensity(scores.value, key, event.currentTarget.value)
}
</script>
<template>
  <section :class="styles.signature" :aria-label="text.beer">
    <h3 :class="styles.sectionTitle">{{ text.beer }}</h3>
    <div :class="styles.dials">
      <div v-for="key in hopMeasures" :key="key" :class="styles.dialCard" :data-measure="key">
        <div :class="styles.dial" aria-hidden="true">
          <svg viewBox="0 0 120 65" focusable="false">
            <path :d="hopGaugeArc" />
            <path v-if="(scores[key] ?? 0) > 0" :class="styles.dialFill" :d="hopGaugeArc"
              pathLength="5" :stroke-dasharray="scores[key] + ' 5'" />
          </svg>
          <b>{{ scores[key] ?? '—' }}<small> / 5</small></b>
        </div>
        <strong>{{ text[key] }}</strong>
        <select v-if="editable" :aria-label="text[key]" :class="styles.input" :data-testid="'beer-' + key + '-score'" :value="scores[key] ?? ''" @change="edit(key,$event)">
          <option value="">{{ text.missing }}</option>
          <option v-for="n in tastingScale" :key="n" :value="n">{{ n }} / 5</option>
        </select>
        <span v-else :class="styles.srOnly">{{ scores[key] === undefined ? text.missing : scores[key] + ' / 5' }}</span>
      </div>
    </div>
  </section>
</template>
